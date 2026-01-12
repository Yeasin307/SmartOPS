import { useState, useEffect } from 'react';
import { put } from '../../utils/httpHelper';
import Loader from '../../assets/images/infinity.gif';
import getProjectType from "../../assets/data/project/project-type.json";

const ProjectTypeEdit = ({
    contentGuid,
    types,
    setTypes,
    setModalIsOpen,
    setAlert,
    setAlertMessage
}) => {
    const [type, setType] = useState("");
    const [description, setDescription] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [loader, setLoader] = useState(false);

    useEffect(() => {
        (async () => {
            setLoader(true);
            // const res = await get(`/api/ProjectType/${contentGuid}`);
            setType(getProjectType.data.type);
            setDescription(getProjectType.data.description);
            setLoader(false);
        }
        )();
    }, [contentGuid]);

    const update = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await put(`/api/ProjectType/${contentGuid}/Update`,
                {
                    guid: contentGuid,
                    type,
                    description
                })
            if (res?.success === true) {
                setLoading(false);
                e.target.reset();
                setModalIsOpen(false);
                setAlertMessage("Updated Project Type Successfully");
                setAlert(true);
                for (let i = 0; i < types.length; i++) {
                    if (types[i].guid === contentGuid) {
                        types[i] = res?.data;
                        break;
                    }
                }
                setTypes([...types]);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setLoading(false);
        }
    }

    return (
        <>
            {
                loader ? <img src={Loader} className="center" alt="" />
                    :
                    <form id="update" onSubmit={update}>

                        <div className="form-group">
                            <label>Project type</label><code>*</code>
                            <input
                                required
                                type="text"
                                className="form-control"
                                placeholder="Project Type"
                                value={type}
                                onChange={e => setType(e.target.value)}
                            />
                            <span style={{ color: '#dc3545' }}>{errors?.Type}</span>
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                required
                                className="form-control"
                                placeholder="Description"
                                value={description}
                                onChange={e => setDescription(e.target.value)} />
                            <span style={{ color: '#dc3545' }}>{errors?.Description}</span>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-success btn-block btn-flat"
                            disabled={loading}
                        >
                            {loading && <i className="fas fa-spinner fa-spin"></i>}
                            {loading && <span> Updating</span>}
                            {!loading && <span> Update</span>}
                        </button>

                    </form>
            }
        </>
    )
}

export default ProjectTypeEdit;