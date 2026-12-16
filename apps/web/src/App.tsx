import { CameraTest } from './screens/CameraTest';
import { Home } from './screens/Home';

// Day zero has two pages, so a path check is enough; a router comes with
// the real screens if it is needed.
export function App() {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/camera-test') return <CameraTest />;
  return <Home />;
}
