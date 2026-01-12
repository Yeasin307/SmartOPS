import Spinner from "../assets/images/eclipse.gif";

export const FullPageLoader = () => {
    return (
        // <div className="fp-container" style={{ zIndex: '999' }}>
        <div className="fp-container">
            <img src={Spinner} className="fp-loader" alt="loading..." />
        </div>
    )
}

export default FullPageLoader;
