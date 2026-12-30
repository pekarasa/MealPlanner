import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ok, type Result } from '../../shared/result';
import { useCatalogue } from '../catalogue/useCatalogue';
import { STORAGE_ERROR_MESSAGES } from '../../shared/messages';
import type { StorageError } from '../../storage/storageError';
import { createMemoryStore } from '../../test/memoryStore';
import { createStoreWithoutDishes } from '../../test/catalogueStore';
import { STARTER_DISHES } from '../../domain/starterDishes';
import type { KeyValueStore } from '../../storage/keyValueStore';
import { DataSection } from './DataSection';
import { EXCHANGE_TEXT, EXPORT_FILE_NAME } from './messages';

type StorageResult = Result<KeyValueStore, StorageError>;

function Harness({ storage }: { readonly storage: StorageResult }) {
  const controller = useCatalogue(storage);
  return (
    <>
      <p aria-label="dish count">{controller.catalogue.dishes.length}</p>
      <DataSection controller={controller} />
    </>
  );
}

function validFile(content: unknown): File {
  return new File([JSON.stringify(content)], 'dishes.json', { type: 'application/json' });
}

const SINGLE_DISH_DOCUMENT = {
  version: 1,
  categories: ['Rice'],
  dishes: [{ title: 'Curry', categories: ['Rice'], ingredients: [], source: null, variant: null }],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('DataSection export', () => {
  it('downloads the catalogue as a JSON file', async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:export');
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }));
    const clicks: { href: string; download: string }[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicks.push({ href: this.href, download: this.download });
    });
    render(<Harness storage={ok(createStoreWithoutDishes())} />);

    await user.click(screen.getByRole('button', { name: EXCHANGE_TEXT.exportButton }));

    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob.type).toBe('application/json');
    expect(JSON.parse(await blob.text())).toEqual({
      version: 1,
      categories: ['Potatoes', 'Pasta', 'Rice'],
      dishes: [],
    });
    expect(clicks).toEqual([{ href: 'blob:export', download: EXPORT_FILE_NAME }]);

    vi.unstubAllGlobals();
  });
});

describe('DataSection import', () => {
  it('imports a chosen file and reports the summary', async () => {
    const user = userEvent.setup();
    render(<Harness storage={ok(createStoreWithoutDishes())} />);

    await user.upload(
      screen.getByLabelText(EXCHANGE_TEXT.importLabel),
      validFile(SINGLE_DISH_DOCUMENT),
    );

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Added 1 dish and 0 categories. Skipped 0 dishes that already exist.',
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByLabelText('dish count')).toHaveTextContent('1');
  });

  it('reports a file that is not valid JSON and keeps the catalogue', async () => {
    const user = userEvent.setup();
    render(<Harness storage={ok(createStoreWithoutDishes())} />);

    await user.upload(
      screen.getByLabelText(EXCHANGE_TEXT.importLabel),
      new File(['{not json'], 'broken.json', { type: 'application/json' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(EXCHANGE_TEXT.invalidJson);
    expect(screen.getByLabelText('dish count')).toHaveTextContent('0');
  });

  it('reports the location of invalid data', async () => {
    const user = userEvent.setup();
    render(<Harness storage={ok(createStoreWithoutDishes())} />);
    const invalid = {
      ...SINGLE_DISH_DOCUMENT,
      dishes: [{ ...SINGLE_DISH_DOCUMENT.dishes[0], title: ' ' }],
    };

    await user.upload(screen.getByLabelText(EXCHANGE_TEXT.importLabel), validFile(invalid));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid data at dishes[0].title: must be a non-empty text.',
    );
  });

  it('reports an unsupported format version', async () => {
    const user = userEvent.setup();
    render(<Harness storage={ok(createMemoryStore())} />);

    await user.upload(
      screen.getByLabelText(EXCHANGE_TEXT.importLabel),
      validFile({ ...SINGLE_DISH_DOCUMENT, version: 2 }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This file uses format version 2, which is not supported.',
    );
  });

  it('reports a file that cannot be read', async () => {
    const user = userEvent.setup();
    render(<Harness storage={ok(createStoreWithoutDishes())} />);
    const file = validFile(SINGLE_DISH_DOCUMENT);
    vi.spyOn(file, 'text').mockRejectedValue(new Error('NotReadableError'));

    await user.upload(screen.getByLabelText(EXCHANGE_TEXT.importLabel), file);

    expect(await screen.findByRole('alert')).toHaveTextContent(EXCHANGE_TEXT.fileReadError);
  });

  it('reports when the changes cannot be saved and does not show a summary', async () => {
    const user = userEvent.setup();
    const store: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    render(<Harness storage={ok(store)} />);

    await user.upload(
      screen.getByLabelText(EXCHANGE_TEXT.importLabel),
      validFile(SINGLE_DISH_DOCUMENT),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(STORAGE_ERROR_MESSAGES.writeFailed);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('refuses to import while the stored data is blocked', async () => {
    const user = userEvent.setup();
    render(<Harness storage={ok(createMemoryStore({ 'mealplanner.catalogue': '{broken' }))} />);

    await user.click(screen.getByRole('button', { name: EXCHANGE_TEXT.exampleButton }));

    expect(screen.getByRole('alert')).toHaveTextContent(STORAGE_ERROR_MESSAGES.corrupt);
    expect(screen.getByLabelText('dish count')).toHaveTextContent(String(STARTER_DISHES.length));
  });
});

describe('DataSection example data', () => {
  it('loads the example dishes and skips them on the second load', async () => {
    const user = userEvent.setup();
    render(<Harness storage={ok(createStoreWithoutDishes())} />);
    const loadExample = screen.getByRole('button', { name: EXCHANGE_TEXT.exampleButton });

    await user.click(loadExample);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Added 5 dishes and 0 categories. Skipped 0 dishes that already exist.',
    );
    expect(screen.getByLabelText('dish count')).toHaveTextContent('5');

    await user.click(loadExample);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Added 0 dishes and 0 categories. Skipped 5 dishes that already exist.',
    );
    expect(screen.getByLabelText('dish count')).toHaveTextContent('5');
  });

  it('does nothing when the file picker is closed without a file', () => {
    render(<Harness storage={ok(createStoreWithoutDishes())} />);

    fireEvent.change(screen.getByLabelText(EXCHANGE_TEXT.importLabel), { target: { files: [] } });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
