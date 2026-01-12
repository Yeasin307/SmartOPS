import { useState, useEffect } from 'react';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import { State, City } from 'country-state-city';
import 'react-phone-number-input/style.css';
import { put } from '../../utils/httpHelper';
import getCompany from '../../assets/data/company/company.json';
import getCompanyTypes from '../../assets/data/company/company-types.json';
import Loader from '../../assets/images/infinity.gif';
import useAuth from '../../hooks/useAuth';

const CompanyEdit = ({
    contentGuid,
    setModalIsOpen,
    companies,
    setCompanies
}) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [companyTypes, setCompanyTypes] = useState([]);
    const [companyTypeGuid, setCompanyTypeGuid] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [altPhone, setAltPhone] = useState("");
    const [email, setEmail] = useState("");
    const [addressLine1, setAddressLine1] = useState("");
    const [city, setCity] = useState("");
    const [country, setCountry] = useState("");
    const [state, setState] = useState("");
    const [zip, setZip] = useState("");
    const [notes, setNotes] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [loader, setLoader] = useState(false);

    useEffect(() => {
        (async () => {
            setLoader(true);
            // const companyRes = await get(`/api/Company/${contentGuid}`);
            setCompanyTypeGuid(getCompany.data?.companyType?.guid);
            setName(getCompany.data?.name);
            setPhone(getCompany.data?.phone);
            setAltPhone(getCompany.data?.altPhone);
            setEmail(getCompany.data?.email);
            setAddressLine1(getCompany.data?.address?.addressLine1);
            setCity(getCompany.data?.address?.city);
            setCountry(getCompany.data?.address?.country);
            setState(getCompany.data?.address?.state);
            setZip(getCompany.data?.address?.zip);
            setNotes(getCompany.data?.notes);
            // const companyTypesRes = await get('/api/CompanyType/GetAll');
            const activeCompanyType = getCompanyTypes?.data?.filter(compType => compType.isActive === true);
            setCompanyTypes(activeCompanyType);
            setLoader(false);
        }
        )();
    }, [contentGuid]);

    const update = async (e) => {
        e.preventDefault();
        if ((phone ? isValidPhoneNumber(phone) : true) && (altPhone ? isValidPhoneNumber(altPhone) : true)) {
            setLoading(true);
            try {
                const res = await put(`/api/Company/${contentGuid}/Update`, {
                    companyTypeGuid,
                    name,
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
                    setColor("info");
                    setSeverity("success");
                    setAlertMessage("Updated Company Successfully");
                    setAlert(true);
                    const updatedCompanies = companies.map(comp => {
                        if (comp.guid === contentGuid) {
                            const companyType = companyTypes.find(compType => compType.guid === companyTypeGuid);
                            comp.name = name;
                            comp.companyType.type = companyType.type;
                            comp.address.fullAddress = res.data?.address?.fullAddress;
                        }
                        return comp;
                    });
                    setCompanies(updatedCompanies);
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

    return (
        <>
            {loader ? <img src={Loader} className="center" alt="Loading..." />
                :
                <form id="company-update" onSubmit={update}>
                    <div className="row">

                        <div className="col-sm-6">

                            <div className="form-group">
                                <label htmlFor="name">Name</label><code>*</code>
                                <input
                                    required
                                    type="text"
                                    className="form-control"
                                    placeholder="Company Name"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                />
                                <span className='font-italic text-danger small'>{errors?.Name}</span>
                            </div>

                            <div className="form-group">
                                <label htmlFor="companyTypeId">Company Type</label><code>*</code>
                                <select
                                    required
                                    className="custom-select"
                                    value={companyTypeGuid}
                                    onChange={e => setCompanyTypeGuid(e.target.value)}
                                >
                                    {companyTypes?.map(compType => (
                                        <option
                                            key={compType?.guid}
                                            value={compType?.guid}
                                        >
                                            {compType?.type}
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
                                    initialValueFormat="national"
                                    className="form-control phone-custom-input"
                                    placeholder="Phone Number"
                                    value={phone}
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
                                    initialValueFormat="national"
                                    className="form-control phone-custom-input"
                                    placeholder="Alternate Number"
                                    value={altPhone}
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
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                />
                                <span className='font-italic text-danger small'>{errors?.Email}</span>
                            </div>
                        </div>

                        <div className="col-sm-6">

                            <div className="form-group">
                                <label htmlFor="street">AddressLine1</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="AddressLine1"
                                    value={addressLine1}
                                    onChange={e => setAddressLine1(e.target.value)}

                                />
                                <span className='font-italic text-danger small'>{errors?.AddressLine1}</span>
                            </div>

                            <div className="form-group">
                                <label htmlFor="country">Country</label>
                                <select
                                    className="custom-select"
                                    value={country}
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
                                    value={zip}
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
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.Notes}</span>
                        </div>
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

export default CompanyEdit;