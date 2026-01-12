import { useState, useEffect } from "react";
import Select from "react-select";
import CreatableSelect from "react-select/creatable";
import dayjs from "dayjs";
import { Modal } from "react-bootstrap";
import { State, City } from "country-state-city";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import { post } from "../../utils/httpHelper";
import useAuth from "../../hooks/useAuth";
import getProjectTypes from "../../assets/data/project/project-types.json";
import getCompanies from "../../assets/data/company/companies.json";
import getCompanyTypes from "../../assets/data/company/company-types.json";

const ProjectCreate = ({
  modalIsOpen,
  setModalIsOpen,
  projects,
  setProjects
}) => {
  const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
  const [projectTypes, setProjectTypes] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companyTypes, setCompanyTypes] = useState([]);
  const [projectTypeGuid, setProjectTypeGuid] = useState(null);
  const [communityName, setCommunityName] = useState("");
  const [clientGuid, setClientGuid] = useState(null);
  const [developerGuid, setDeveloperGuid] = useState(null);
  const [telcoGuid, setTelcoGuid] = useState(null);
  const [propSignDate, setPropSignDate] = useState(null);
  const [projectStartDate, setProjectStartDate] = useState(dayjs(new Date()).format('YYYY-MM-DD'));
  const [constructionStartDate, setConstructionStartDate] = useState(null);
  const [firstOccupancyDate, setFirstOccupancyDate] = useState(null);
  const [finalOccupancyDate, setFinalOccupancyDate] = useState(null);
  const [totalTowers, setTotalTowers] = useState(0);
  const [totalUnits, setTotalUnits] = useState(0);
  const [billableUnits, setBillableUnits] = useState(0);
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [zip, setZip] = useState("");
  const [createCompany, setCreateCompany] = useState(false);
  const [name, setName] = useState(null);
  const [companyTypeGuid, setCompanyTypeGuid] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let timer;
    (async () => {
      setDataLoading(true);
      // const projectTypesRes = await get("/api/ProjectType/GetAll");
      // const companiesRes = await get("/api/Company/GetAll");
      // const companyTypesRes = await get("/api/CompanyType/GetAll");
      setProjectTypes(getProjectTypes.data);
      setCompanies(getCompanies.data);
      setCompanyTypes(getCompanyTypes.data);
      timer = setTimeout(() => {
        setDataLoading(false);
      }, 1000);
    })();

    return () => clearTimeout(timer);
  }, []);

  const clientOptions = [];
  const developerOptions = [];
  const telcoOptions = [];

  companies.forEach(com => {
    const obj = {};
    obj["label"] = com.name;
    obj["value"] = com.guid;

    clientOptions.push(obj);

    if (com?.companyType?.isADeveloper === true) {
      developerOptions.push(obj);
    }

    if (com?.companyType?.type === "Telco") {
      telcoOptions.push(obj);
    }
  });

  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedDev, setSelectedDev] = useState(null);
  const [selectedTelco, setSelectedTelco] = useState(null);

  const setDefValClient = (data) => {
    setSelectedClient(data);
    setClientGuid(data.value);
  };

  const setDefValDev = (data) => {
    setSelectedDev(data);
    setDeveloperGuid(data.value);
  };

  const setDefValTelco = (data) => {
    setSelectedTelco(data);
    setTelcoGuid(data.value);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await post("/api/Project/Create",
        {
          communityName,
          projectTypeGuid,
          clientGuid,
          developerGuid,
          telcoGuid,
          projectInformation: {
            projectStartDate,
            propSignDate,
            constructionStartDate,
            firstOccupancyDate,
            finalOccupancyDate,
            totalTowers,
            totalUnits,
            billableUnits
          },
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
        setModalIsOpen(false);
        setProjects([res.data, ...projects]);
        setColor("info");
        setSeverity("success");
        setAlertMessage("Created Project Successfully");
        setAlert(true);
        setTimeout(() => {
          window.location.href = "/pm/project/" + res.data?.guid + "/show#team";
        }, 1000);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await post('/api/Company/Create',
        {
          companyTypeGuid,
          name: name?.value
        })
      if (res?.success === true) {
        setLoading(false);
        e.target.reset();
        setCompanies([res.data, ...companies]);
        setCreateCompany(false);
        setColor("info");
        setSeverity("success");
        setAlertMessage("CREATED COMPANY SUCCESSFULLY");
        setAlert(true);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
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
    <Modal
      size="lg"
      backdrop="static"
      className="pt-5 pb-2"
      style={{ zIndex: '1201' }}
      show={modalIsOpen}
      onHide={() => setModalIsOpen(false)}
    >

      <Modal.Header closeButton>
        <h4
          className="w-100 text-center"
          hidden={!createCompany}
        >
          Create New Company
        </h4>
        <h4
          className="w-100 text-center"
          hidden={createCompany}
        >
          Create New Project
        </h4>
      </Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>

        <form
          id="create-project"
          onSubmit={handleCreateProject}
          hidden={createCompany}
        >

          <div className="form-group w-75 center">
            <label>Project Type<code>*</code></label>
            <select
              required
              className="custom-select"
              onChange={(e) => setProjectTypeGuid(e.target.value)}
            >
              <option value="">Select</option>
              {dataLoading && <option value="">Loading...</option>}
              {projectTypes.map(pType => <option key={pType.guid} value={pType.guid}>{pType.type}</option>)}
            </select>
            <span className='font-italic text-danger small'>{errors?.ProjectTypeGuid}</span>
          </div>

          <div className="form-group w-75 center">
            <label>Community Name<code>*</code></label>
            <input
              required
              type="text"
              className="form-control"
              placeholder="Community Name"
              onChange={(e) => setCommunityName(e.target.value)}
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
            <label>Developer<code>*</code></label>
            <Select
              className="font-italic"
              options={developerOptions}
              value={selectedDev}
              onChange={(opt) => setDefValDev(opt)}
            />
            <span className='font-italic text-danger small'>{errors?.DeveloperGuid}</span>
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

          <div className="w-75 center">
            <p className="text-primary text-right">
              <u
                style={{ cursor: 'pointer' }}
                onClick={() => setCreateCompany(true)}
              >
                CREATE NEW COMPANY
              </u>
            </p>
          </div>

          <h4 className="text-center horizontal-line my-4">Milestone Dates</h4>

          <div className="form-group w-75 center pb-3">
            <label>Proposal Sign Date</label>
            <DesktopDatePicker
              className="form-control"
              format='DD MMMM YYYY'
              value={propSignDate}
              onChange={(value) => setPropSignDate(dayjs(value).format('YYYY-MM-DD'))}
            />
            {errors?.PropSignDate && <><br /><br /></>}
            <span className='font-italic text-danger small'>{errors?.PropSignDate}</span>
          </div>

          <div className="form-group w-75 center pb-3">
            <label>Project Start Date<code>*</code></label>
            <DesktopDatePicker
              className="form-control"
              format='DD MMMM YYYY'
              slotProps={{ textField: { required: true } }}
              value={dayjs(projectStartDate)}
              onChange={(value) => setProjectStartDate(dayjs(value).format('YYYY-MM-DD'))}
            />
            {errors?.ProjectStartDate && <><br /><br /></>}
            <span className='font-italic text-danger small'>{errors?.ProjectStartDate}</span>
          </div>

          <div className="form-group  w-75 center pb-3">
            <label>Construction Start Date<code>*</code></label>
            <DesktopDatePicker
              className="form-control"
              format='DD MMMM YYYY'
              slotProps={{ textField: { required: true } }}
              value={constructionStartDate}
              onChange={(value) => setConstructionStartDate(dayjs(value).format('YYYY-MM-DD'))}
            />
            {errors?.ConstructionStartDate && <><br /><br /></>}
            <span className='font-italic text-danger small'>{errors?.ConstructionStartDate}</span>
          </div>

          <div className="form-group w-75 center pb-3">
            <label>First Occupancy Date</label>
            <DesktopDatePicker
              className="form-control"
              format='DD MMMM YYYY'
              value={firstOccupancyDate}
              onChange={(value) => setFirstOccupancyDate(dayjs(value).format('YYYY-MM-DD'))}
            />
            {errors?.FirstOccupancyDate && <><br /><br /></>}
            <span className='font-italic text-danger small'>{errors?.FirstOccupancyDate}</span>
          </div>

          <div className="form-group w-75 center pb-3">
            <label>Final Commissioning Date</label>
            <DesktopDatePicker
              className="form-control"
              format='DD MMMM YYYY'
              value={finalOccupancyDate}
              onChange={(value) => setFinalOccupancyDate(dayjs(value).format('YYYY-MM-DD'))}
            />
            {errors?.FinalOccupancyDate && <><br /><br /></>}
            <span className='font-italic text-danger small'>{errors?.FinalOccupancyDate} </span>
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
              onChange={(e) => setTotalTowers(e.target.value)}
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
              onChange={(e) => setTotalUnits(e.target.value)}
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
              onChange={(e) => setBillableUnits(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.BillableUnits}</span>
          </div>

          <div className="form-group w-75 center">
            <label>Address Line 1</label>
            <input
              type="text"
              className="form-control"
              placeholder="Address Line 1"
              onChange={(e) => setAddressLine1(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.AddressLine1}</span>
          </div>

          <div className="form-group w-75 center">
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

          <div className="form-group w-75 center">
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

          <div className="form-group w-75 center">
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

          <div className="form-group w-75 center pb-3">
            <label>ZIP/Postal Code</label>
            <input
              type="text"
              className="form-control"
              placeholder="ZIP/Postal Code"
              onChange={(e) => setZip(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.Zip}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-flat mt-n1 w-75 center rounded"
            disabled={loading}
          >
            {loading && <i className="fas fa-spinner fa-spin"></i>}
            {loading && <span> Creating</span>}
            {!loading && <span> Create</span>}
          </button>

        </form>

        <form
          id="create-company"
          onSubmit={handleCreateCompany}
          hidden={!createCompany}
        >

          <div className="form-group w-75 center">
            <label>Name</label><code>*</code>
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

          <div className="form-group w-75 center">
            <label>Company Type</label><code>*</code>
            <select
              required
              className="custom-select"
              onChange={(e) => setCompanyTypeGuid(e.target.value)}
            >
              <option value="">Select</option>
              {companyTypes?.map(type => (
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

          <div className="row">

            <div className="col-6">
              <button
                type="button"
                className="btn btn-dark w-50 center"
                onClick={() => setCreateCompany(false)}
              >
                Back
              </button>
            </div>

            <div className="col-6">
              <button
                type="submit"
                className="btn btn-primary w-50 center"
                disabled={loading}
              >
                {loading && <i className="fas fa-spinner fa-spin"></i>}
                {loading && <span> Creating</span>}
                {!loading && <span> Create</span>}
              </button>
            </div>

          </div>

        </form>

      </Modal.Body>

    </Modal>
  );
};

export default ProjectCreate;
