import { useState, useRef } from 'react';
import { post } from "../../utils/httpHelper";
import useAuth from '../../hooks/useAuth';

const CompanyTypeCreate = ({
    setModalIsOpen,
    companyTypes,
    setCompanyTypes
}) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [type, setType] = useState("");
    const [description, setDescription] = useState("");
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(false);
    const checkbox = useRef();

    const create = async (e) => {
        e.preventDefault();
        setLoading(true);
        const isADeveloper = checkbox?.current?.checked;
        try {
            const res = await post('/api/CompanyType/Create',
                {
                    type,
                    description,
                    isADeveloper
                })
            if (res?.success === true) {
                setLoading(false);
                e.target.reset();
                setModalIsOpen(false);
                setCompanyTypes([res.data, ...companyTypes]);
                setColor("info");
                setSeverity("success");
                setAlertMessage("Company Type Created Successfully");
                setAlert(true);
            }
            else {
                setColor("error");
                setSeverity("error");
                setAlertMessage(res?.message);
                setAlert(true);
                setLoading(false);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setColor("error");
            setSeverity("error");
            setAlertMessage(error?.response?.data?.message);
            setAlert(true);
            setLoading(false);
        }
    }

    return (
        <form id="create" onSubmit={create}>

            <div className="form-group">
                <label htmlFor="type">Company Type</label><code>*</code>
                <input
                    required
                    type="text"
                    className="form-control"
                    placeholder="Company Type"
                    onChange={e => setType(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.Type}</span>
            </div>

            <div className="form-group">
                <label htmlFor="description">Description</label><code>*</code>
                <textarea
                    required
                    className="form-control"
                    placeholder="Description"
                    onChange={e => setDescription(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.Description}</span>
            </div>

            <div className="form-group">
                <label htmlFor="isDeveloper">Is A Developer</label>
                <input
                    type="checkbox"
                    className="form-check-input ml-3"
                    ref={checkbox}
                />
                <span className='font-italic text-danger small'>{errors?.IsADeveloper}</span>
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
    )
}

export default CompanyTypeCreate;