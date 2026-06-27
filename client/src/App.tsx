import { Toaster } from 'react-hot-toast';
import { TaskTrackerPage } from './pages/TaskTrackerPage';

function App() {
  return (
    <>
      <TaskTrackerPage />
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#1c1b1a',
            color: '#fafaf9',
            fontSize: '13px',
            borderRadius: '8px',
          },
          success: { iconTheme: { primary: '#2d6a4f', secondary: '#fafaf9' } },
          error: { iconTheme: { primary: '#d2451e', secondary: '#fafaf9' } },
        }}
      />
    </>
  );
}

export default App;
