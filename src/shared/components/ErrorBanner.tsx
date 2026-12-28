import styles from './ErrorBanner.module.css';

interface ErrorBannerProps {
  readonly message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div role="alert" className={styles.banner}>
      {message}
    </div>
  );
}
