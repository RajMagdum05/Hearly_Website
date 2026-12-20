import Hero from './hero/Hero.jsx';
import Story from './sections/Story.jsx';
import {downloadUrl} from './config/product.js';
export default function App(){return <><header className="shell nav"><a className="brand" href="#product"><img src={import.meta.env.BASE_URL+'brand/hearly-logo.svg'} alt="" width="36" height="36"/>Hearly</a><nav aria-label="Main navigation"><a href="#product">Product</a><a href="#download">Download</a></nav></header><main><Hero/><Story/><section className="shell section" id="download"><h2>Understanding is one shortcut away.</h2>{downloadUrl?<a className="button" href={downloadUrl}>Download for Windows</a>:<p>Windows download details coming soon.</p>}</section></main><footer className="shell footer">© Hearly</footer></>}
