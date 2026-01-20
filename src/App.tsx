import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter as Router } from 'react-router-dom';
import { queryClient } from './lib/queryClient';
import { ThemeProvider } from './contexts/ThemeContext';
import AppRoutes from './routes';
import './App.css';
import { Provider } from 'react-redux';
import { store } from './store';
import ProtectedRoute from '../src/routes/ProtectedRoute';
import { ColorProvider } from './contexts/ColorContext';

function App() {
  return (
    <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <ColorProvider>
      <ThemeProvider>
        <Router>
          <AppRoutes />
        </Router>
        
        
        {/* DevTools - hapus di production */}
        {process.env.NODE_ENV === 'development' && (
          <ReactQueryDevtools initialIsOpen={false} />
        )}
      </ThemeProvider>
      </ColorProvider>
    </QueryClientProvider>
    </Provider>
  );
}

export default App;