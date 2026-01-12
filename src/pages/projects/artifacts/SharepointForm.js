import React from 'react';

const SharepointForm = ({ link, setLink, updateProject, error, closeWindow }) => {
    return (
        <form className="form" onSubmit={updateProject}>
            <div className="form-group">
                <label>Sharepoint URL</label>
                <input
                    type="url"
                    className="form-control"
                    placeholder="URL"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                >
                </input>
                <span className='font-italic text-danger small'>{error}</span>
            </div>
            <div className="form-group">
                <button
                    className="btn btn-sm btn-success float-right"
                    type="submit"
                    hidden={closeWindow}
                >Save</button>
                <button
                    className="btn btn-sm btn-success float-right"
                    type="submit"
                    hidden={!closeWindow}
                    disabled
                >Saving...</button>
            </div>
        </form>
    );
};

export default SharepointForm;