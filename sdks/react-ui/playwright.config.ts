import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'test',testMatch:'panel.e2e.spec.ts',workers:1,use:{trace:'off',screenshot:'off'},reporter:'line'});
