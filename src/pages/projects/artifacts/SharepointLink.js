import { useState } from 'react';
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import { put } from '../../../utils/httpHelper';
import sharepointColor from '../../../assets/images/sharepoint-color.png';
import sharepointGray from '../../../assets/images/sharepoint-gray.png';
import SharepointForm from './SharepointForm';

const SharepointLink = ({ project, link, setLink, isDisabled }) => {
    const [closeWindow, setCloseWindow] = useState(false);
    const [error, setError] = useState("");

    const updateProject = async (e) => {
        e.preventDefault();
        try {
            const res = await put(`/api/Project/${project.guid}/Update`,
                [{ path: "SHAREPOINT", value: link }]);
            if (res?.success) {
                setCloseWindow(true);
                setError("");
            }
        } catch {
            setError('Invalid URL');
        }
    };

    return (
        <div>
            <div className="sharepoint">
                {link ? (
                    <a href={link} target="_blank" rel="noreferrer">
                        <img alt="" src={sharepointColor} width='32px' height='32px' />
                    </a>
                ) : (
                    <img alt="" src={sharepointGray} width='32px' height='32px' />
                )}
                {!isDisabled && (
                    <Popup
                        trigger={<span style={{ cursor: 'pointer' }} className="sharepoint-add">+</span>}
                        position="bottom center"
                        contentStyle={{ width: "300px" }}
                    >
                        {(close) => (
                            <>
                                {closeWindow && (close(), setCloseWindow(false))}
                                <SharepointForm
                                    link={link}
                                    setLink={setLink}
                                    updateProject={updateProject}
                                    error={error}
                                    closeWindow={closeWindow}
                                />
                            </>
                        )}
                    </Popup>
                )}
            </div>
        </div>
    );
};

export default SharepointLink;