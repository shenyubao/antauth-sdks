import React from 'react';import {createRoot} from 'react-dom/client';
import {AuthPanel} from '@antauth/react-ui';import {createTauriClient} from '@antauth/tauri';import '@antauth/react-ui/style.css';
const client=createTauriClient();
createRoot(document.getElementById('root')!).render(<React.StrictMode><AuthPanel client={client} title="Tauri 接入示例"/></React.StrictMode>);
