import './Loader.css';

function Loader({ size = 'medium', text = '' }) {
    return (
        <div className={`loader-container loader-${size}`}>
            <div className="loader-spinner">
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
            </div>
            {text && <p className="loader-text">{text}</p>}
        </div>
    );
}

export default Loader;
