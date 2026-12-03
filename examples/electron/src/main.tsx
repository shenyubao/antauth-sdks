import React from 'react';import {createRoot} from 'react-dom/client';
import {AuthPanel} from '@antauth/react-ui';import '@antauth/react-ui/style.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><AuthPanel client={(window as any).antauth} title="Electron 接入示例"/></React.StrictMode>);
