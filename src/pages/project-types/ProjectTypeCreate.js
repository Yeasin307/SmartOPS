import { useState } from 'react';
import { post } from '../../utils/httpHelper';

const ProjectTypeCreate = ({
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

    const create = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await post('/api/ProjectType/Create',
                {
                    type,
                    description
                })
            if (res?.success === true) {
                setLoading(false);
                e.target.reset();
                setModalIsOpen(false);
                setTypes([res.data, ...types]);
                setAlertMessage("Project Type Created Successfully");
                setAlert(true);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setLoading(false);
        }
    }

    return (
        <>
            <form id="create" onSubmit={create}>

                <div className="form-group">
                    <label>Project Type</label><code>*</code>
                    <input
                        required
                        type="text"
                        className="form-control"
                        placeholder="Project Type"
                        onChange={e => setType(e.target.value)}
                    />
                    <span style={{ color: '#dc3545' }}>{errors?.Type}</span>
                </div>

                <div className="form-group">
                    <label>Description</label><code>*</code>
                    <textarea
                        required
                        placeholder="Description"
                        className="form-control"
                        onChange={e => setDescription(e.target.value)}
                    />
                    <span style={{ color: '#dc3545' }}>{errors?.Description}</span>
                </div>

                <button
                    type="submit"
                    className="btn btn-primary btn-block btn-flat"
                    disabled={loading}
                >
                    {loading && <i className="fas fa-spinner fa-spin"></i>}
                    {loading && <span> Creating</span>}
                    {!loading && <span> Create</span>}
                </button>

            </form>
        </>
    )
}

export default ProjectTypeCreate;