import { Modal } from "react-bootstrap";
import { useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { get, put } from "../../utils/httpHelper";

const ProjectIntegrationEdit = ({
  show,
  setShow,
  setProjectIntegrations,
  integrationItem,
  vendorOptions,
  offeringTypes,
  statusTypes,
  actionTypes,
  projectGuid
}) => {
  const [vendorSupport, setVendorSupport] = useState(integrationItem.vendorDirectSupport ?
    { label: "YES", value: true } : { label: "NO", value: false }
  );
  const [vendor, setVendor] = useState(integrationItem.company ? {
    label: integrationItem?.company?.name,
    value: integrationItem?.company?.guid
  } : "");
  const [offeringType, setOfferingType] = useState({
    label: integrationItem.offeringType && integrationItem.offeringType.replaceAll('_', ' '),
    value: integrationItem.offeringType
  });
  const [status, setStatus] = useState(integrationItem.status ? {
    label: integrationItem.status === "NotInitiated" ? "Not Initiated"
      : integrationItem.status === "Ongoing" ? "Ongoing"
        : integrationItem.status === "Confirmed" ? "Confirmed"
          : integrationItem.status === "ToBeConfirmed" ? "To be Confirmed"
            : integrationItem.status === "NotRequired" ? "Not Required"
              : "Buyer's Upgrade",
    value: integrationItem.status
  } : "");
  const [actionBy, setActionBy] = useState({
    label: integrationItem.actionBy,
    value: integrationItem.actionBy
  });
  const [vendorVersion, setVendorVersion] = useState(integrationItem.vendorVersion);
  const [vendorHardware, setVendorHardware] = useState(integrationItem.vendorHardware);
  const [totalCount, setTotalCount] = useState(integrationItem.totalCount);
  const [busArrNotes, setBusArrNotes] = useState(integrationItem.businessArrangementNotes);
  const [notes, setNotes] = useState(integrationItem.notes);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const notifySuccess = (message) => toast.success(message);

  const update = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await put(`/api/Project/Integrations/${integrationItem.guid}/Update`,
        {
          notes,
          offeringType: offeringType.value,
          status: status.value,
          companyGuid: vendor.value || null,
          businessArrangementNotes: busArrNotes,
          vendorVersion,
          vendorHardware,
          vendorDirectSupport: vendorSupport.value,
          totalCount: totalCount || null,
          actionBy: actionBy.value
        });
      if (res?.success === true) {
        const projectIntegrationsRes = await get(`/api/Project/Integrations/GetByProject/${projectGuid}`);
        setProjectIntegrations(projectIntegrationsRes?.data);
        setErrors({});
        setLoading(false);
        notifySuccess("Updated Integration Successfully");
        setShow(false);
      }
    } catch (error) {
      setLoading(false);
      setErrors(error?.response?.data?.errors);
    }
  };

  return (
    <Modal
      show={show}
      className="pt-5 pb-2"
      style={{ zIndex: '1201' }}
      size="xl"
      backdrop="static"
      onHide={() => setShow(false)}
    >

      <Modal.Header closeButton>Update Project Integration : {integrationItem?.integrationItem?.description}</Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>

        <form
          id="update"
          className="row"
          onSubmit={update}
        >

          <div className="col-md-3" style={{ paddingBottom: "10px" }}>
            <label>Integration</label>
            <input
              type="text"
              readOnly={true}
              className="form-control"
              value={integrationItem?.integrationItem?.description}
            />
          </div>

          <div className="col-md-3" style={{ paddingBottom: "10px" }}>
            <label>Type</label>
            <input
              type="text"
              readOnly={true}
              className="form-control"
              value={integrationItem.type}
            />
          </div>

          <div className="col-md-3" style={{ paddingBottom: "10px" }}>
            <label>Business Arrangement</label>
            <input
              type="text"
              readOnly={true}
              className="form-control"
              value={integrationItem.businessArrangement}
            />
          </div>

          <div className="col-md-3" style={{ paddingBottom: "10px", zIndex: '5' }}>
            <label>Manufacturer Direct Support</label>
            <Select
              placeholder=""
              name="vendor_support"
              options={[
                { label: "YES", value: true },
                { label: "NO", value: false }
              ]}
              value={vendorSupport}
              onChange={(value) => setVendorSupport(value)
              }
            />
            <span className='font-italic text-danger small'>{errors?.VendorDirectSupport}</span>
          </div>

          <div className="col-md-3" style={{ paddingBottom: "10px" }}>
            <label>Manufacturer</label>
            <Select
              name="vendor"
              value={vendor}
              options={vendorOptions}
              onChange={(value) => setVendor(value)}
            />
            <span className='font-italic text-danger small'>{errors?.CompanyGuid}</span>
          </div>

          <div className="col-md-2">
            <label>Quantity</label>
            <input
              className="form-control"
              type="number"
              name="total_count"
              placeholder="Quantity"
              value={totalCount}
              onChange={(e) => setTotalCount(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.TotalCount}</span>
          </div>

          <div className="col-md-3" style={{ paddingBottom: "10px", zIndex: '4' }}>
            <label>Offering Type</label><code>*</code>
            <Select
              options={offeringTypes}
              value={offeringType}
              onChange={(value) => setOfferingType(value)}
            />
            <span className='font-italic text-danger small'>{errors?.OfferingType}</span>
          </div>

          <div className="col-md-2" style={{ paddingBottom: "10px", zIndex: '4' }}>
            <label>Status</label><code>*</code>
            <Select
              options={statusTypes}
              value={status}
              onChange={(value) => setStatus(value)}
            />
            <span className='font-italic text-danger small'>{errors?.Status}</span>
          </div>

          <div className="col-md-2" style={{ paddingBottom: "10px" }}>
            <label>Vendor Version</label>
            <input
              name="vendor_version"
              placeholder="Vendor Version"
              className="form-control"
              value={vendorVersion}
              onChange={(e) => setVendorVersion(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.VendorVersion}</span>
          </div>

          <div className="col-md-2" style={{ paddingBottom: "10px" }}>
            <label>Vendor Hardware</label>
            <input
              name="vendor_hardware"
              placeholder="Vendor Hardware"
              className="form-control"
              value={vendorHardware}
              onChange={(e) => setVendorHardware(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.VendorHardware}</span>
          </div>

          <div className="col-md-3" style={{ paddingBottom: "10px" }}>
            <label>Business Arrangement Notes</label>
            <textarea
              name="business_arrangement_notes"
              className="form-control"
              placeholder="Business Arrangement Notes"
              rows={1}
              value={busArrNotes}
              onChange={(e) => setBusArrNotes(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.BusinessArrangementNotes}</span>
          </div>

          <div className="col-md-3" style={{ zIndex: '3' }}>
            <label>Action By</label>
            <Select
              name="action_by"
              options={actionTypes}
              value={actionBy}
              onChange={(value) => setActionBy(value)}
            />
            <span className='font-italic text-danger small'>{errors?.ActionBy}</span>
          </div>

          <div className="col-md-4" style={{ paddingBottom: "10px" }}>
            <label>Notes</label>
            <textarea
              name="notes"
              className="form-control"
              placeholder="Notes"
              rows={1}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.Notes}</span>
          </div>

          <div className="col-md-12 d-flex justify-content-center py-2">
            <button
              type="submit"
              className="btn btn-success btn-block btn-flat w-25"
              disabled={loading}
            >
              {loading && <i className="fas fa-spinner fa-spin"></i>}
              {loading && <span> Updating</span>}
              {!loading && <span> Submit</span>}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default ProjectIntegrationEdit;
