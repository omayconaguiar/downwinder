import { getInstance } from '@module-federation/enhanced/runtime';
import styles from './Seam.module.css';

interface SeamProps {
  name: string;
  version: string;
  /** Where this part of the page was downloaded from. */
  origin: string;
}

/** The magenta note that says which release of an app this part is, and where it came from. */
export function Seam({ name, version, origin }: SeamProps) {
  return (
    <p className={styles.seam}>
      <strong>
        {name} {version}
      </strong>{' '}
      from <a href={origin}>{new URL(origin).host}</a>
    </p>
  );
}

/** The same note for a remote, using what the federation runtime recorded when it loaded it. */
export function RemoteSeam({ name }: { name: string }) {
  const remote = getInstance()?.moduleCache.get(name)?.remoteInfo;
  if (!remote) return null;
  const { origin } = new URL(remote.entry);
  return <Seam name={name} version={remote.buildVersion ?? ''} origin={origin} />;
}
