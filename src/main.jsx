import React from 'react';
import { createRoot } from 'react-dom/client';
import HubApp from './hub/HubApp.jsx';

createRoot(document.getElementById('root')).render(<React.StrictMode><HubApp /></React.StrictMode>);
