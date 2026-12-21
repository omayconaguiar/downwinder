import { Component, type ReactNode, Suspense } from 'react';
import { RemoteSeam } from './Seam.tsx';
import styles from './RemoteSlot.module.css';

interface RemoteSlotProps {
  /** The remote's Module Federation name. */
  name: string;
  /** What readers call this part of the page, for the message when it can't load. */
  title: string;
  showSeam: boolean;
  children: ReactNode;
}

/** Gives a remote its own loading state and its own failure, so it can't take the page down. */
export function RemoteSlot({ name, title, showSeam, children }: RemoteSlotProps) {
  return (
    <div className={styles.slot} data-remote={name} data-seam={showSeam}>
      <RemoteBoundary title={title}>
        <Suspense fallback={<p className={styles.message}>Loading</p>}>
          {showSeam && <RemoteSeam name={name} />}
          {children}
        </Suspense>
      </RemoteBoundary>
    </div>
  );
}

class RemoteBoundary extends Component<{ title: string; children: ReactNode }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className={styles.message} role="alert">
        <p>{this.props.title} could not be loaded. The rest of the page still works.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Reload the page
        </button>
      </div>
    );
  }
}
