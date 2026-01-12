import { Modal } from "react-bootstrap";
import { useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { get, put } from "../../utils/httpHelper";

const ProjectHardwareEdit = (
  {
    show,
    setShow,
    projectGuid,
    setProjectHardware,
    hardwareItem,
    offeringTypes,
    actionTypes
  }) => {
  const [model, setModel] = useState({
    label: hardwareItem.modelNumber,
    value: hardwareItem.modelNumber
  })
  const [firmware, setFirmware] = useState({
    label: hardwareItem.firmwareVersion,
    value: hardwareItem.firmwareVersion
  });
  const [color, setColor] = useState({ label: hardwareItem.color, value: hardwareItem.color });
  const [customFirmware, setCustomFirmware] = useState({
    label: hardwareItem.customFirmware ? "YES" : "NO",
    value: hardwareItem.customFirmware
  });
  const [offeringType, setOfferingType] = useState({
    label: hardwareItem.offeringType.replaceAll('_', ' '),
    value: hardwareItem.offeringType
  });
  const [actionBy, setActionBy] = useState({
    label: hardwareItem.actionBy,
    value: hardwareItem.actionBy
  });
  const [totalCount, setTotalCount] = useState(hardwareItem.totalCount);
  const [description, setDescription] = useState(hardwareItem.note);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const notifySuccess = (message) => toast.success(message);

  const update = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await put(`/api/Project/Hardware/${hardwareItem.guid}/Update`,
        {
          modelNumber: model.value,
          firmwareVersion: firmware.value,
          color: color.value,
          customFirmware: customFirmware.value,
          totalCount: totalCount,
          offeringType: offeringType.value,
          actionBy: actionBy.value,
          note: description
        });
      if (res?.success === true) {
        setLoading(false);
        setErrors({});
        setShow(false);
        notifySuccess("Updated Hardware Successfully");
        const projectHardwareRes = await get(`/api/Project/Hardware/GetByProject/${projectGuid}`);
        setProjectHardware(projectHardwareRes?.data);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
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

      <Modal.Header closeButton>Update Project Hardware : {hardwareItem?.hardware?.name}</Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>

        <form
          className="row"
          onSubmit={update}
        >

          <div className="col-md-4">
            <label>Name</label>
            <input
              type="text"
              className="form-control"
              readOnly={true}
              value={hardwareItem?.hardware?.name}
            />
          </div>

          <div className="col-md-2">
            <label>Model number</label><code>*</code>
            <Select
              name="model"
              value={model}
              options={hardwareItem?.hardware?.modelNumbers.map(model => ({ label: model, value: model }))}
              onChange={(value) => setModel(value)}
            />
            <span className='font-italic text-danger small'>{errors?.ModelNumber}</span>
          </div>

          <div className="col-md-2">
            <label>Firmware version</label><code>*</code>
            <Select
              name="firmwareVersion"
              value={firmware}
              options={hardwareItem.hardware.firmwareVersions.map(firmware => ({ label: firmware, value: firmware }))}
              onChange={(value) => setFirmware(value)}
            />
            <span className='font-italic text-danger small'>{errors?.FirmwareVersion}</span>
          </div>

          <div className="col-md-2">
            <label>Color</label><code>*</code>
            <Select
              name="color"
              options={hardwareItem.hardware.colors.map(color => ({ label: color, value: color }))}
              value={color}
              onChange={(value) => setColor(value)}
            />
            <span className='font-italic text-danger small'>{errors?.Color}</span>
          </div>

          <div className="col-md-2" style={{ paddingBottom: "10px" }}>
            <label>Custom firmware</label>
            <Select
              type="text"
              name="customFirmware"
              options={[
                { label: "YES", value: true },
                { label: "NO", value: false }
              ]}
              value={customFirmware}
              onChange={(value) => setCustomFirmware(value)}
            />
            <span className='font-italic text-danger small'>{errors?.CustomFirmware}</span>
          </div>

          <div className="col-md-3" style={{ paddingBottom: "10px" }}>
            <label>Type</label>
            <Select
              name="offeringType"
              value={offeringType}
              options={offeringTypes}
              onChange={(value) => setOfferingType(value)}
            />
            <span className='font-italic text-danger small'>{errors?.OfferingType}</span>
          </div>

          <div className="col-md-2">
            <label>Quantity</label><code>*</code>
            <input
              required
              type="number"
              className="form-control"
              placeholder="Quantity"
              value={totalCount}
              onChange={(e) => setTotalCount(e.target.value)}
            ></input>
            <span className='font-italic text-danger small'>{errors?.TotalCount}</span>
          </div>

          <div className="col-md-2">
            <label>Action By</label>
            <Select
              name="action_by"
              options={actionTypes}
              value={actionBy}
              onChange={(value) => setActionBy(value)}
            />
            <span className='font-italic text-danger small'>{errors?.ActionBy}</span>
          </div>

          <div className="col-md-3">
            <label>Notes</label>
            <textarea
              className="form-control"
              name="notes"
              placeholder="Notes"
              rows={1}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
            <span className='font-italic text-danger small'>{errors?.Note}</span>
          </div>

          <div className="col-md-2">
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

        </form>
      </Modal.Body>
    </Modal>
  );
};

export default ProjectHardwareEdit;