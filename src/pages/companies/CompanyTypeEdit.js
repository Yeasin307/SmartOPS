import { useState, useEffect } from 'react';
import { put } from "../../utils/httpHelper";
import getCompanyType from "../../assets/data/company/company-type.json";
import Loader from '../../assets/images/infinity.gif';
import useAuth from '../../hooks/useAuth';

const CompanyTypeEdit = ({
    guid,
    setModalIsOpen,
    companyTypes,
    setCompanyTypes
}) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [type, setType] = useState("");
    const [description, setDescription] = useState("");
    const [isADeveloper, setIsADeveloper] = useState(null);
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loader, setLoader] = useState(false);

    useEffect(() => {
        (async () => {
            setLoader(true);
            // const res = await get(`/api/CompanyType/${guid}`);
            setType(getCompanyType.data?.type);
            setDescription(getCompanyType.data?.description);
            setIsADeveloper(getCompanyType.data?.isADeveloper);
            setLoader(false);
        })()
    }, [guid]);

    const update = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await put(`/api/CompanyType/${guid}/Update`,
                {
                    guid,
                    type,
                    isADeveloper,
                    description
                })
            if (res?.success === true) {
                setLoading(false);
                e.target.reset();
                setModalIsOpen(false);
                setColor("info");
                setSeverity("success");
                setAlertMessage("Company Type Updated Successfully");
                setAlert(true);
                const updatedCompanyTypes = companyTypes.map(compType => {
                    if (compType.guid === guid) {
                        compType.type = type;
                        compType.description = description;
                    }
                    return compType;
                });
                setCompanyTypes(updatedCompanyTypes);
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
        <div>
            {loader ?
                <img src={Loader} className="center" alt="Loader" />
                :
                <form id="update" onSubmit={update}>
                    <div className="form-group">
                        <label htmlFor="type">Company Type</label><code>*</code>
                        <input
                            required
                            type="text"
                            className="form-control"
                            placeholder="Company type"
                            value={type}
                            onChange={(e) => setType(e?.target?.value)}
                        />
                        <span className='font-italic text-danger small'>{errors?.Type}</span>
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label><code>*</code>
                        <textarea
                            required
                            className="form-control"
                            placeholder="Description"
                            value={description}
                            onChange={(e) => setDescription(e?.target?.value)} />
                        <span className='font-italic text-danger small'>{errors?.Description}</span>
                    </div>

                    <div className="form-group">
                        <label htmlFor="isDeveloper">Is A Developer</label>
                        <input
                            type="checkbox"
                            className="form-check-input ml-3"
                            defaultChecked={isADeveloper}
                            onClick={() => { setIsADeveloper(!isADeveloper) }}
                        />
                        <span className='font-italic text-danger small'>{errors?.IsADeveloper}</span>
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
        </div>
    )
}

export default CompanyTypeEdit;