import { useState, useEffect } from "react";
import { Modal } from 'react-bootstrap';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import { State, City } from 'country-state-city';
import 'react-phone-number-input/style.css';
import { get, post } from "../../utils/httpHelper";
import getCompanies from "../../assets/data/company/companies.json";

const ContactCreate = ({
  showCreate,
  setShowCreate,
  contacts,
  setContacts,
  projectGuid,
  setEligibleContacts,
  setAlert,
  setColor,
  setSeverity,
  setAlertMessage
}) => {
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [companyGuid, setCompanyGuid] = useState("");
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
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    (async () => {
      // const res = await get('/api/Company/GetAll');
      setCompanies(getCompanies.data);
    })();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    if ((phone ? isValidPhoneNumber(phone) : true) && (altPhone ? isValidPhoneNumber(altPhone) : true)) {
      setLoading(true);
      try {
        const res = await post("/api/Contact/Create",
          {
            name,
            title,
            companyGuid,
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
          });
        if (res?.success === true) {
          setLoading(false);
          e.target.reset();
          setShowCreate(false);
          setContacts && setContacts([res.data, ...contacts]);
          if (projectGuid) {
            const res = await get(`/api/Project/Contact/GetEligibleContacts/${projectGuid}`);
            setEligibleContacts(res?.data);
          }
          setColor('info');
          setSeverity('success');
          setAlertMessage("Contact Created Successfully");
          setAlert(true);
        }
      } catch (error) {
        setErrors(error?.response?.data?.errors);
        setLoading(false);
      }
    }
  };

  return (
    <Modal
      show={showCreate}
      className="pt-5 pb-2"
      style={{ zIndex: '1201' }}
      size="lg"
      backdrop="static"
      onHide={() => setShowCreate(false)}
    >

      <Modal.Header closeButton>
        Create New Contact
      </Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>
        <form id="contact-create" onSubmit={create}>
          <div className="row">

            <div className="col-sm-6">

              <div className="form-group">
                <label>Name</label><code>*</code>
                <input
                  required
                  type="text"
                  className="form-control"
                  placeholder="Name"
                  onChange={(e) => setName(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.Name}</span>
              </div>

              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Title"
                  onChange={(e) => setTitle(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.Title}</span>
              </div>

              <div className="form-group">
                <label>Company</label><code>*</code>
                <select
                  required
                  className="custom-select"
                  onChange={(e) => setCompanyGuid(e.target.value)}
                >
                  <option value="">Select</option>
                  {companies?.map((company) => {
                    return (
                      <option key={company.guid} value={company.guid}>
                        {company.name}
                      </option>
                    );
                  })}
                </select>
                <span className='font-italic text-danger small'>{errors?.CompanyGuid}</span>
              </div>

              <div className="form-group">
                <label>Email</label><code>*</code>
                <input
                  required
                  type="email"
                  className="form-control"
                  placeholder="Email"
                  onChange={(e) => setEmail(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.Email}</span>
              </div>

              <div className="form-group">
                <label>Phone</label>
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
                <label>Alternate Phone</label>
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

            </div>

            <div className="col-sm-6">

              <div className="form-group">
                <label>AddressLine1</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="AddressLine1"
                  onChange={(e) => setAddressLine1(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.AddressLine1}</span>
              </div>

              <div className="form-group">
                <label>Country</label>
                <select
                  className="custom-select"
                  onChange={(e) => {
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
                <label>State/Province</label>
                <select
                  className="custom-select"
                  value={state}
                  onChange={(e) => {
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
                <label>City</label>
                <select
                  className="custom-select"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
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
                <label>ZIP</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="ZIP"
                  onChange={(e) => setZip(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.Zip}</span>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  rows={1}
                  type="text"
                  className="form-control"
                  placeholder="Notes"
                  onChange={(e) => setNotes(e.target.value)}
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
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default ContactCreate;
