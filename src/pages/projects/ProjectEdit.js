import { useState, useEffect } from "react";
import Select from "react-select";
import { Modal } from "react-bootstrap";
import { State, City } from "country-state-city";
import { get, put } from "../../utils/httpHelper";
import useAuth from "../../hooks/useAuth";
import getCompanies from "../../assets/data/company/companies.json";

const ProjectEdit = ({
    showProjectEditModal,
    setShowProjectEditModal,
    project,
    setProject
}) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [companies, setCompanies] = useState([]);
    const [communityName, setCommunityName] = useState(project?.communityName);
    const [clientGuid, setClientGuid] = useState(project?.client?.guid);
    const [telcoGuid, setTelcoGuid] = useState(project?.telco?.guid);
    const [totalTowers, setTotalTowers] = useState(project?.projectInformation?.totalTowers);
    const [totalUnits, setTotalUnits] = useState(project?.projectInformation?.totalUnits);
    const [billableUnits, setBillableUnits] = useState(project?.projectInformation?.billableUnits);
    const [addressLine1, setAddressLine1] = useState(project?.address?.addressLine1);
    const [city, setCity] = useState(project?.address?.city);
    const [country, setCountry] = useState(project?.address?.country);
    const [state, setState] = useState(project?.address?.state);
    const [zip, setZip] = useState(project?.address?.zip);
    const [loading, setLoading] = useState(false);
    const [updateBtnDisabled, setUpdateBtnDisabled] = useState(true);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        (async () => {
            // const res = await get("/api/Company/GetAll");
            setCompanies(getCompanies.data);
        })();
    }, []);

    const clientOptions = [];
    const telcoOptions = [];

    companies.forEach(com => {
        const obj = {};
        obj["label"] = com.name;
        obj["value"] = com.guid;

        clientOptions.push(obj);

        if (com?.companyType?.type === "Telco") {
            telcoOptions.push(obj);
        }
    });

    const [selectedClient, setSelectedClient] = useState({ label: project?.client?.name, value: project?.client?.guid });
    const [selectedTelco, setSelectedTelco] = useState({ label: project?.telco?.name, value: project?.telco?.guid });

    const setDefValClient = (data) => {
        setSelectedClient(data);
        setClientGuid(data.value);
        const check = checkChange(project?.client?.guid, data.value);
        btnDisabled(check, 1);
    };

    const setDefValTelco = (data) => {
        setSelectedTelco(data);
        setTelcoGuid(data.value);
        const check = checkChange(project?.telco?.guid, data.value);
        btnDisabled(check, 2);
    };

    const checkChange = (previousValue, currentValue) => {
        // eslint-disable-next-line eqeqeq
        return previousValue == currentValue ? false : true;
    };

    const [checkChangeForm] = useState([false, false, false, false, false, false, false, false, false]);

    const btnDisabled = (check, index) => {
        check ? checkChangeForm[index] = true : checkChangeForm[index] = false;
        checkChangeForm.includes(true) ? setUpdateBtnDisabled(false) : setUpdateBtnDisabled(true);
    };

    const handleUpdateProject = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await put(`/api/Project/${project?.guid}/UpdateSummary`,
                {
                    communityName,
                    ClientID: clientGuid,
                    telcoId: telcoGuid,
                    totalTowers,
                    totalUnits,
                    billableUnits,
                    address: {
                        addressLine1,
                        city,
                        state,
                        zip,
                        country
                    }
                })
            if (res?.success === true) {
                setLoading(false);
                setErrors({});
                e.target.reset();
                setShowProjectEditModal(false);
                const projectRes = await get(`/api/Project/${project?.guid}`);
                setProject(projectRes?.data);
                setColor("info");
                setSeverity("success");
                setAlertMessage("Updated");
                setAlert(true);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setLoading(false);
        }
    };

    return (
        <Modal
            size="lg"
            backdrop="static"
            className="pt-5 pb-2"
            style={{ zIndex: '1201' }}
            show={showProjectEditModal}
            onHide={() => setShowProjectEditModal(false)}
        >

            <Modal.Header closeButton>
                <h4 className="w-100 text-center">Update Project</h4>
            </Modal.Header>

            <Modal.Body style={{ overflow: "visible" }}>

                <form
                    id="update-project"
                    onSubmit={handleUpdateProject}
                >

                    <div className="form-group w-75 center">
                        <label>Community Name<code>*</code></label>
                        <input
                            required
                            type="text"
                            className="form-control"
                            placeholder="Community Name"
                            value={communityName}
                            onChange={(e) => {
                                setCommunityName(e.target.value);
                                const check = checkChange(project?.communityName, e.target.value);
                                btnDisabled(check, 0);
                            }}
                        />
                        <span className='font-italic text-danger small'>{errors?.CommunityName}</span>
                    </div>

                    <div className="form-group w-75 center">
                        <label>Client<code>*</code></label>
                        <Select
                            className="font-italic"
                            options={clientOptions}
                            value={selectedClient}
                            onChange={(opt) => setDefValClient(opt)}
                        />
                        <span className='font-italic text-danger small'>{errors?.ClientGuid}</span>
                    </div>

                    <div className="form-group w-75 center">
                        <label>Telco</label>
                        <Select
                            className="font-italic"
                            options={telcoOptions}
                            value={selectedTelco}
                            onChange={(opt) => setDefValTelco(opt)}
                        />
                        <span className='font-italic text-danger small'>{errors?.TelcoGuid}</span>
                    </div>

                    <h4 className="text-center horizontal-line my-4">Property Info</h4>

                    <div className="form-group w-75 center">
                        <label>Total Towers</label><code>*</code>
                        <input
                            required
                            min={1}
                            type="number"
                            className="form-control"
                            placeholder="Total Towers"
                            value={totalTowers}
                            onChange={(e) => {
                                setTotalTowers(e.target.value);
                                const check = checkChange(project?.projectInformation?.totalTowers, e.target.value);
                                btnDisabled(check, 3);
                            }}
                        />
                        <span className='font-italic text-danger small'>{errors?.TotalTowers}</span>
                    </div>

                    <div className="form-group w-75 center">
                        <label>Total Units</label><code>*</code>
                        <input
                            required
                            min={1}
                            type="number"
                            className="form-control"
                            placeholder="Total Units"
                            value={totalUnits}
                            onChange={(e) => {
                                setTotalUnits(e.target.value);
                                const check = checkChange(project?.projectInformation?.totalUnits, e.target.value);
                                btnDisabled(check, 4);
                            }}
                        />
                        <span className='font-italic text-danger small'>{errors?.TotalUnits}</span>
                    </div>

                    <div className="form-group w-75 center">
                        <label>Total Billable Units</label><code>*</code>
                        <input
                            required
                            min={1}
                            type="number"
                            className="form-control"
                            placeholder="Total Billable Units"
                            value={billableUnits}
                            onChange={(e) => {
                                setBillableUnits(e.target.value);
                                const check = checkChange(project?.projectInformation?.billableUnits, e.target.value);
                                btnDisabled(check, 5);
                            }}
                        />
                        <span className='font-italic text-danger small'>{errors?.BillableUnits}</span>
                    </div>

                    <div className="form-group w-75 center">
                        <label>Address Line 1</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Address Line 1"
                            value={addressLine1}
                            onChange={(e) => {
                                setAddressLine1(e.target.value);
                                const check = checkChange(project?.address?.addressLine1, e.target.value);
                                btnDisabled(check, 6);
                            }}
                        />
                        <span className='font-italic text-danger small'>{errors?.AddressLine1}</span>
                    </div>

                    <div className="form-group w-75 center">
                        <label>Country</label>
                        <select
                            className="custom-select"
                            value={country}
                            onChange={(e) => {
                                setCountry(e.target.value);
                                setState("");
                                setCity("");
                                const checkCountry = checkChange(project?.address?.country, e.target.value);
                                const checkState = checkChange(project?.address?.state, "");
                                const checkCity = checkChange(project?.address?.city, "");
                                btnDisabled(checkCountry, 7);
                                btnDisabled(checkState, 8);
                                btnDisabled(checkCity, 9);
                            }}
                        >
                            <option value="">Select</option>
                            <option value="CA">Canada</option>
                            <option value="US">USA</option>
                        </select>
                        <span className='font-italic text-danger small'>{errors?.Country}</span>
                    </div>

                    <div className="form-group w-75 center">
                        <label>State/Province</label>
                        <select
                            className="custom-select"
                            value={state}
                            onChange={(e) => {
                                setState(e.target.value);
                                setCity("");
                                const checkState = checkChange(project?.address?.state, e.target.value);
                                const checkCity = checkChange(project?.address?.city, "");
                                btnDisabled(checkState, 8);
                                btnDisabled(checkCity, 9);
                            }}
                        >
                            <option value="">Select</option>
                            {State.getStatesOfCountry(country)?.map(state =>
                                <option
                                    key={state.isoCode}
                                    value={state.isoCode}
                                >
                                    {state.name}
                                </option>
                            )}
                        </select>
                        <span className='font-italic text-danger small'>{errors?.State}</span>
                    </div>

                    <div className="form-group w-75 center">
                        <label>City</label>
                        <select
                            className="custom-select"
                            value={city}
                            onChange={(e) => {
                                setCity(e.target.value);
                                const check = checkChange(project?.address?.city, e.target.value);
                                btnDisabled(check, 9);
                            }}
                        >
                            <option value="">Select</option>
                            {City.getCitiesOfState(country, state)?.map(city =>
                                <option
                                    key={city.name}
                                    value={city.name}
                                >
                                    {city.name}
                                </option>
                            )}
                        </select>
                        <span className='font-italic text-danger small'>{errors?.City}</span>
                    </div>

                    <div className="form-group w-75 center pb-3">
                        <label>ZIP/Postal Code</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="ZIP/Postal Code"
                            value={zip}
                            onChange={(e) => {
                                setZip(e.target.value);
                                const check = checkChange(project?.address?.zip, e.target.value);
                                btnDisabled(check, 10);
                            }}
                        />
                        <span className='font-italic text-danger small'>{errors?.Zip}</span>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-block btn-flat mt-n1 w-75 center rounded"
                        disabled={loading || updateBtnDisabled}
                    >
                        {loading && <i className="fas fa-spinner fa-spin"></i>}
                        {loading && <span> Updating</span>}
                        {!loading && <span> Update</span>}
                    </button>

                </form>

            </Modal.Body>

        </Modal>
    );
};

export default ProjectEdit;
