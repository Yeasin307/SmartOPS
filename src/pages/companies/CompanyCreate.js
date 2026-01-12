import { useState, useEffect } from 'react';
import CreatableSelect from 'react-select/creatable';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import { State, City } from 'country-state-city';
import 'react-phone-number-input/style.css';
import { post } from '../../utils/httpHelper';
import getCompanyTypes from '../../assets/data/company/company-types.json';
import useAuth from '../../hooks/useAuth';

const CompanyCreate = ({
    setModalIsOpen,
    companies,
    setCompanies
}) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [types, setTypes] = useState([]);
    const [companyTypeGuid, setCompanyTypeGuid] = useState("");
    const [name, setName] = useState(null);
    const [phone, setPhone] = useState("");
    const [altPhone, setAltPhone] = useState("");
    const [email, setEmail] = useState("");
    const [addressLine1, setAddressLine1] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [zip, setZip] = useState("");
    const [country, setCountry] = useState("");
    const [notes, setNotes] = useState("");
    const [errors, setErrors] = useState({});
    const [openMenu, setOpenMenu] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        (async () => {
            // const res = await get('/api/CompanyType/GetAll');
            const activeCompanyType = getCompanyTypes.data.filter(compType => compType.isActive === true);
            setTypes(activeCompanyType);
        }
        )();
    }, []);

    const create = async (e) => {
        e.preventDefault();
        if ((phone ? isValidPhoneNumber(phone) : true) && (altPhone ? isValidPhoneNumber(altPhone) : true)) {
            setLoading(true);
            try {
                const res = await post('/api/Company/Create',
                    {
                        companyTypeGuid,
                        name: name?.value,
                        phone,
                        altPhone,
                        email,
                        notes,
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
                    e.target.reset();
                    setModalIsOpen(false);
                    setCompanies && setCompanies([res.data, ...companies]);
                    setColor("info");
                    setSeverity("success");
                    setAlertMessage("CREATED COMPANY SUCCESSFULLY");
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
    }

    const selectStyle = {
        option: base => ({
            ...base,
            color: 'black'
        }),
        control: base => ({
            ...base,
            cursor: 'text'
        })
    };

    const components = {
        DropdownIndicator: null
    };

    return (
        <>
            <form id="company-create" onSubmit={create}>
                <div className="row">

                    <div className="col-sm-6">

                        <div className="form-group">
                            <label htmlFor="name">Name</label><code>*</code>
                            <CreatableSelect
                                isClearable
                                placeholder="Company Name"
                                createOptionPosition="first"
                                components={components}
                                styles={selectStyle}
                                menuIsOpen={openMenu}
                                options={companies?.map(cm => ({ label: cm.name, value: cm.name, isDisabled: true }))}
                                onChange={(value) => setName(value)}
                                isValidNewOption={(value) => {
                                    value.length > 0 ? setOpenMenu(true) : setOpenMenu(false);
                                    if (companies?.some(com => com.name === value)) {
                                        setColor("warning");
                                        setSeverity("warning");
                                        setAlertMessage(`${value} already exists as a company. Would you like to add another company with the same name?`);
                                        setAlert(true);
                                        return true;
                                    }
                                    else {
                                        return true;
                                    }
                                }}
                            />
                            <span className='font-italic text-danger small'>{errors?.Name}</span>
                        </div>

                        {/* <div className="form-group">
                            <label htmlFor="name">Name</label><code>*</code>
                            <input
                                required
                                type="text"
                                className="form-control"
                                placeholder="Company Name"
                                onChange={e => setName(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.Name}</span>
                        </div> */}

                        <div className="form-group">
                            <label htmlFor="companyTypeId">Type</label><code>*</code>
                            <select
                                required
                                className="custom-select"
                                onChange={e => setCompanyTypeGuid(e.target.value)}
                            >
                                <option value="">Select</option>
                                {types?.map(type => (
                                    <option
                                        key={type?.guid}
                                        value={type?.guid}
                                    >
                                        {type?.type}
                                    </option>
                                ))}
                            </select>
                            <span className='font-italic text-danger small'>{errors?.CompanyTypeGuid}</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="phone">Phone</label>
                            <PhoneInput
                                defaultCountry="CA"
                                international={false}
                                className="form-control phone-custom-input"
                                placeholder="Phone Number"
                                onChange={setPhone}
                            />
                            <span className='font-italic text-danger small'>{phone && (!isValidPhoneNumber(phone) && 'Invalid phone number')}</span>
                            <span className='font-italic text-danger small'>{errors?.Phone}</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="altPhone">Alternate Phone</label>
                            <PhoneInput
                                defaultCountry="CA"
                                international={false}
                                className="form-control phone-custom-input"
                                placeholder="Alternate Number"
                                onChange={setAltPhone}
                            />
                            <span className='font-italic text-danger small'>{altPhone && (!isValidPhoneNumber(altPhone) && 'Invalid phone number')}</span>
                            <span className='font-italic text-danger small'>{errors?.AltPhone}</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="Company Email"
                                onChange={e => setEmail(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.Email}</span>
                        </div>
                    </div>

                    <div className="col-sm-6">

                        <div className="form-group">
                            <label htmlFor="addressLine1">AddressLine1</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="AddressLine1"
                                onChange={e => setAddressLine1(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.AddressLine1}</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="country">Country</label>
                            <select
                                className="custom-select"
                                onChange={e => {
                                    setCountry(e.target.value);
                                    setState("");
                                    setCity("");
                                }}
                            >
                                <option value="">Select</option>
                                <option value="CA">Canada</option>
                                <option value="US">USA</option>
                            </select>
                            <span className='font-italic text-danger small'>{errors?.Country}</span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="state">State/Province</label>
                            <select
                                className="custom-select"
                                value={state}
                                onChange={e => {
                                    setState(e.target.value);
                                    setCity("");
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

                        <div className="form-group">
                            <label htmlFor="city">City</label>
                            <select
                                className="custom-select"
                                value={city}
                                onChange={e => setCity(e.target.value)}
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

                        <div className="form-group">
                            <label htmlFor="zip">ZIP</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="ZIP"
                                onChange={e => setZip(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.Zip}</span>
                        </div>

                    </div>

                </div>

                <div>
                    <div className="form-group">
                        <label htmlFor="notes">Notes</label>
                        <textarea
                            rows={1}
                            className="form-control"
                            placeholder="Notes"
                            onChange={e => setNotes(e.target.value)}
                        />
                        <span className='font-italic text-danger small'>{errors?.Notes}</span>
                    </div>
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

            {/* <Modal
                size="md"
                show={confirmationModalOpen}
                className="my-5 py-5"
                backdrop='static'
                style={{ zIndex: '1201' }}
            >
                <Modal.Body className="text-center">
                    <Typography variant="h6">Are you sure to create a company with existing?</Typography>
                </Modal.Body>

                <Modal.Footer className="border-top-0 center mt-0 pt-0">
                    <Button
                        variant="secondary"
                        style={{ width: '100px' }}
                        onClick={() => setConfirmationModalOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        style={{ width: '100px' }}
                        onClick={() => handleChangeActiveStatus()}
                    >
                        Yes
                    </Button>
                </Modal.Footer>
            </Modal> */}
        </>
    )
}

export default CompanyCreate;