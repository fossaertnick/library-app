import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router';
import './styles/base.css';
import './styles/forms.css';
import './styles/tables.css';

createApp(App).use(router).mount('#app');
