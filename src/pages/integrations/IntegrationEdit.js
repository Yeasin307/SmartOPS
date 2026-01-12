import { Modal } from "react-bootstrap";
import { useState } from "react";
import Select from "react-select";
import { put } from "../../utils/httpHelper";

const IntegrationEdit = ({
  show,
  setShow,
  integrationItem,
  vendorOptions,
  typeOptions,
  applicationOptions,
  integrations,
  setIntegrations,
  setAlert,
  setAlertMessage
}) => {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(integrationItem.description);
  const [type, setType] = useState(integrationItem.integrationType ? { label: integrationItem.integrationType, value: integrationItem.integrationType } : null);
  const [business, setBusiness] = useState(integrationItem.businessArrangement);
  const [vendors, setVendors] = useState(integrationItem.vendors);
  const [application, setApplication] = useState(integrationItem.application ? { label: integrationItem.application, value: integrationItem.application } : null);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await put(`/api/IntegrationItem/${integrationItem.guid}/Update`,
        {
          guid: integrationItem.guid,
          description: name,
          integrationType: type?.value,
          businessArrangement: business,
          vendors,
          application: application?.value
        });
      if (res?.success === true) {
        setLoading(false);
        setErrors({});
        setShow(!show);
        setAlertMessage("Updated Integrations Successfully");
        setAlert(true);
        const updatedIntegrations = integrations.map(int => {
          if (int.guid === integrationItem.guid) {
            int.description = name;
            int.integrationType = type.value;
            int.businessArrangement = business;
            int.vendors = vendors;
            int.application = application.value;
          }
          return int;
        });
        setIntegrations(updatedIntegrations);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      size="lg"
      backdrop="static"
      className="my-5"
      style={{ zIndex: '1201' }}
      onHide={() => setShow(false)}
    >
      <Modal.Header
        closeButton
      >
        Update Integration : {integrationItem.description}
      </Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>
        <form
          className="row"
          id="update"
          onSubmit={handleSubmit}
        >

          <div className="col-md-4">
            <label>Integration</label>
            <input
              required
              className="form-control"
              type="text"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            ></input>
            <span style={{ color: "#dc3545" }}>{errors?.Description}</span>
          </div>

          <div className="col-md-4">
            <label>Type</label>
            <Select
              name="type"
              options={typeOptions}
              value={type}
              onChange={(value) => setType(value)}
            />
            <span style={{ color: "#dc3545" }}>{errors?.IntegrationType}</span>
          </div>

          <div className="col-md-4">
            <label>Business Arrangement</label>
            <input
              className="form-control"
              type="text"
              name="business"
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
            ></input>
            <span style={{ color: "#dc3545" }}>
              {errors?.BusinessArrangement}
            </span>
          </div>

          <div className="col-md-8" style={{ paddingTop: "15px" }}>
            <label>Vendor</label>
            <Select
              name="vendor"
              isMulti
              options={vendorOptions}
              value={vendors}
              onChange={(value) => setVendors(value)}
            />
            <span style={{ color: "#dc3545" }}>{errors?.Vendors}</span>
          </div>

          <div className="col-md-4" style={{ paddingTop: "15px" }}>
            <label>Application</label>
            <Select
              name="application"
              options={applicationOptions}
              value={application}
              onChange={(value) => setApplication(value)}
            />
            <span style={{ color: "#dc3545" }}>{errors?.Application}</span>
          </div>

          <div className="col-md-12 d-flex justify-content-center" style={{ paddingTop: "15px" }}>
            <div className="w-50">
              <label style={{ color: "white" }}>Submit</label>
              <button
                type="submit"
                className="btn btn-success btn-block btn-flat"
                disabled={loading}
              >
                {loading && <i className="fas fa-spinner fa-spin"></i>}
                {loading && <span> Saving</span>}
                {!loading && <span> Submit</span>}
              </button>
            </div>
          </div>
        </form>
        <br />
      </Modal.Body>
    </Modal>
  );
};

export default IntegrationEdit;