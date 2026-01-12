import { useState, useEffect } from "react";
import { Modal } from "react-bootstrap";
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import { State, City } from 'country-state-city';
import 'react-phone-number-input/style.css';
import Loader from "../../assets/images/infinity.gif";
import { put } from "../../utils/httpHelper";
import getCompanies from "../../assets/data/company/companies.json";

const ContactEdit = ({
  showEdit,
  setShowEdit,
  contact,
  contacts,
  setContacts,
  setAlert,
  setColor,
  setSeverity,
  setAlertMessage
}) => {
  const [name, setName] = useState(contact.name);
  const [title, setTitle] = useState(contact.title);
  const [companyGuid, setCompanyGuid] = useState(contact?.company?.guid);
  const [phone, setPhone] = useState(contact.phone);
  const [altPhone, setAltPhone] = useState(contact.altPhone);
  const [email, setEmail] = useState(contact.email);
  const [addressLine1, setAddressLine1] = useState(contact?.address?.addressLine1);
  const [city, setCity] = useState(contact?.address?.city);
  const [country, setCountry] = useState(contact?.address?.country);
  const [state, setState] = useState(contact?.address?.state);
  const [zip, setZip] = useState(contact?.address?.zip);
  const [notes, setNotes] = useState(contact.notes);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [loader, setLoader] = useState(false);

  useEffect(() => {
    (async () => {
      setLoader(true);
      // const res = await get('/api/Company/GetAll');
      setCompanies(getCompanies.data);
      setLoader(false);
    })();
  }, []);

  const update = async (e) => {
    e.preventDefault();
    if ((phone ? isValidPhoneNumber(phone) : true) && (altPhone ? isValidPhoneNumber(altPhone) : true)) {
      setLoading(true);
      try {
        const res = await put(`/api/Contact/${contact.guid}/Update`,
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
          setShowEdit(false);
          setColor('info');
          setSeverity('success');
          setAlertMessage("Updated Contact Successfully");
          setAlert(true);
          const updatedContacts = contacts.map(cont => {
            if (cont.guid === contact.guid) {
              cont.name = name;
              cont.title = title;
              cont.company.guid = companyGuid;
              cont.company.name = res.data?.company?.name;
              cont.phone = phone;
              cont.altPhone = altPhone;
              cont.email = email;
              cont.address.addressLine1 = addressLine1;
              cont.address.city = city;
              cont.address.state = state;
              cont.address.zip = zip;
              cont.address.country = country;
              cont.notes = notes;
            }
            return cont;
          });
          setContacts(updatedContacts);
        }
      } catch (error) {
        setErrors(error?.response?.data?.errors);
        setLoading(false);
      }
    }
  };

  return (
    <Modal
      show={showEdit}
      size="lg"
      backdrop="static"
      className="pt-5 pb-2"
      style={{ zIndex: '1201' }}
      onHide={() => setShowEdit(false)}
    >
      <Modal.Header closeButton>
        Update Contact : {contact.name}
      </Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>
        {loader && <img src={Loader} className="center" alt="" />}

        {!loader && <form id="contact-update" onSubmit={update}>
          <div className="row">

            <div className="col-sm-6">

              <div className="form-group">
                <label>Name</label><code>*</code>
                <input
                  required
                  type="text"
                  className="form-control"
                  placeholder="Name"
                  value={name}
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
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.Title}</span>
              </div>

              <div className="form-group">
                <label>Company</label><code>*</code>
                <select
                  required
                  className="custom-select"
                  value={companyGuid}
                  onChange={(e) => setCompanyGuid(e.target.value)}
                >
                  {companies.map((company) => {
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.Email}</span>
              </div>

              <div className="form-group">
                <label>Phone</label>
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
                <label>Alternate Phone</label>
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

            </div>

            <div className="col-sm-6">

              <div className="form-group">
                <label>AddressLine1</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="AddressLine1"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                />
                <span className='font-italic text-danger small'>{errors?.AddressLine1}</span>
              </div>

              <div className="form-group">
                <label>Country</label>
                <select
                  className="custom-select"
                  value={country}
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
                  value={zip}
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
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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
          </div>
        </form>}
      </Modal.Body>
    </Modal >
  );
};

export default ContactEdit;
