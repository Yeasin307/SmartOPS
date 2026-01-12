import { Modal } from "react-bootstrap";
import { useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { post } from "../../utils/httpHelper";

const ProjectIntegrationCreate = ({
    show,
    setShow,
    projectIntegrations,
    setProjectIntegrations,
    integrationItem,
    vendorOptions,
    offeringTypes,
    statusTypes,
    actionTypes,
    projectGuid
}) => {
    const [offeringType, setOfferingType] = useState("");
    const [status, setStatus] = useState("");
    const [totalCount, setTotalCount] = useState("");
    const [vendor, setVendor] = useState("");
    const [vendorVersion, setVendorVersion] = useState("");
    const [vendorHardware, setVendorHardware] = useState("");
    const [vendorSupport, setVendorSupport] = useState("");
    const [busArrNotes, setBusArrNotes] = useState("");
    const [actionBy, setActionBy] = useState("");
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const notifySuccess = (message) => toast.success(message);
    const notifyError = (message) => toast.error(message);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!offeringType || !status) {
            !offeringType ? setErrors({ OfferingType: "Offering Type must not be empty" }) : setErrors({ Status: "Status must not be empty" })
        }
        else {
            setLoading(true);
            try {
                const res = await post("/api/Project/Integrations/Attach",
                    {
                        integrationItemGuid: integrationItem.guid,
                        projectGuid,
                        notes,
                        type: integrationItem.integrationType,
                        offeringType: offeringType.value,
                        status: status.value,
                        companyGuid: vendor.value || null,
                        businessArrangement: integrationItem.businessArrangement,
                        businessArrangementNotes: busArrNotes,
                        vendorVersion,
                        vendorHardware,
                        vendorDirectSupport: vendorSupport.value,
                        totalCount: totalCount || null,
                        actionBy: actionBy.value
                    });
                if (res?.success === true) {
                    setLoading(false);
                    setErrors({});
                    setShow(false);
                    setProjectIntegrations([res.data, ...projectIntegrations]);
                    notifySuccess("Added Integration Successfully");
                }
                else {
                    notifyError(res?.message);
                    setLoading(false);
                }
            } catch (error) {
                setErrors(error?.response?.data?.errors);
                setLoading(false);
            }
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

            <Modal.Header closeButton>Create Project Integration : {integrationItem?.description}</Modal.Header>

            <Modal.Body style={{ overflow: "visible" }}>

                <form
                    className="row"
                    id="create"
                    onSubmit={handleSubmit}
                >

                    <div className="col-md-3" style={{ paddingBottom: "10px" }}>
                        <label>Integration</label>
                        <input
                            readOnly={true}
                            name="integration_name"
                            className="form-control"
                            value={integrationItem.description}
                        />
                        <span className='font-italic text-danger small'>{errors?.IntegrationItemGuid}</span>
                    </div>

                    <div className="col-md-3" style={{ paddingBottom: "10px" }}>
                        <label>Type</label>
                        <input
                            readOnly={true}
                            name="integration_type"
                            className="form-control"
                            value={integrationItem.integrationType}
                        />
                        <span className='font-italic text-danger small'>{errors?.Type}</span>
                    </div>

                    <div className="col-md-3" style={{ paddingBottom: "10px" }}>
                        <label>Business Arrangement</label>
                        <input
                            readOnly={true}
                            name="business_arrangement"
                            className="form-control"
                            value={integrationItem.businessArrangement}
                        />
                        <span className='font-italic text-danger small'>{errors?.BusinessArrangement}</span>
                    </div>

                    <div className="col-md-3" style={{ paddingBottom: "10px", zIndex: '5' }}>
                        <label>Manufacturer Direct Support</label>
                        <Select
                            name="vendor_support"
                            options={[
                                { label: "YES", value: true },
                                { label: "NO", value: false }
                            ]}
                            value={vendorSupport}
                            onChange={(value) => setVendorSupport(value)}
                        />
                        <span className='font-italic text-danger small'>{errors?.VendorDirectSupport}</span>
                    </div>

                    <div className="col-md-3" style={{ paddingBottom: "10px", zIndex: '3' }}>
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

                    <div className="col-md-3" style={{ zIndex: '4' }}>
                        <label>Offering Type</label><code>*</code>
                        <Select
                            options={offeringTypes}
                            value={offeringType}
                            onChange={(value) => setOfferingType(value)}
                        />
                        <span className='font-italic text-danger small'>{errors?.OfferingType}</span>
                    </div>

                    <div className="col-md-2" style={{ zIndex: '4' }}>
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
                            {loading && <span> Saving</span>}
                            {!loading && <span> Submit</span>}
                        </button>
                    </div>

                </form>

            </Modal.Body>
        </Modal>
    );
};

export default ProjectIntegrationCreate;