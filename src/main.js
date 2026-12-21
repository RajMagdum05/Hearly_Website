import './style.css';
import { DOWNLOAD_URL } from './config.js';
import './stage.js';
import './gallery.js';

// Point every download button at the installer once there is one.
if (DOWNLOAD_URL) document.querySelectorAll('[data-download]').forEach((a) => { a.href = DOWNLOAD_URL; });
