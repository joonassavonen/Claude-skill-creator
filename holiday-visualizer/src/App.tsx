import { MapView } from './components/MapView';
import { BottomSheet } from './components/BottomSheet';
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.shell}>
      <MapView />
      <header className={styles.titleBar}>
        <div className={styles.titleEyebrow}>A Mediterranean Trip</div>
        <h1 className={styles.titleHead}>Sardinia</h1>
      </header>
      <BottomSheet />
    </div>
  );
}
