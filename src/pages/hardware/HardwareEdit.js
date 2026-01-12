import { Modal } from "react-bootstrap";
import { useState } from "react";
import CreatableSelect from "react-select/creatable";
import { put } from "../../utils/httpHelper";

const HardwareEdit = ({
  show,
  setShow,
  hardware,
  setHardware,
  hardwareItem,
  colors,
  setAlert,
  setAlertMessage
}) => {
  const [name, setName] = useState(hardwareItem.name);
  const [model, setModel] = useState(hardwareItem?.modelNumbers?.map(mn => {
    const obj = {};
    obj["label"] = mn;
    obj["value"] = mn;
    return obj;
  }));
  const [firmwareVersions, setFirmwareVersions] = useState(hardwareItem?.firmwareVersions?.map(firmware => {
    const obj = {};
    obj["label"] = firmware;
    obj["value"] = firmware;
    return obj;
  }));
  const [color, setColor] = useState(hardwareItem?.colors?.map(col => {
    const obj = {};
    obj["label"] = col;
    obj["value"] = col;
    return obj;
  }));
  const [notes, setNotes] = useState(hardwareItem?.notes);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await put(`/api/Hardware/${hardwareItem?.guid}/Update`,
        {
          guid: hardwareItem?.guid,
          name,
          modelNumbers: model.map(mod => mod.value),
          firmwareVersions: firmwareVersions.map(version => version.value),
          colors: color.map(col => col.value),
          notes
        });
      if (res?.success === true) {
        setLoading(false);
        setErrors({});
        setShow(false);
        setAlertMessage("Updated Hardware Successfully");
        setAlert(true);
        const updatedHardware = hardware.map(hw => {
          if (hw.guid === hardwareItem.guid) {
            hw.name = name;
            hw.modelNumbers = model.map(mod => mod.value);
            hw.firmwareVersions = firmwareVersions.map(version => version.value);
            hw.colors = color.map(col => col.value);
            hw.notes = notes;
          }
          return hw;
        });
        setHardware(updatedHardware);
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
      className="pt-5 pb-2"
      style={{ zIndex: '1201' }}
      onHide={() => setShow(false)}
    >
      <Modal.Header closeButton>
        Update Hardware : {hardwareItem.name}
      </Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>
        <form
          id="update"
          className="row"
          onSubmit={handleSubmit}
        >

          <div className="col-md-12 col-lg-6">

            <div>
              <label>Name<code>*</code></label>
              <input
                required
                name="name"
                type="text"
                className="form-control"
                placeholder="Hardware Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Name}</span>
            </div>

            <div className="mt-3">
              <label>Model Number</label>
              <CreatableSelect
                isMulti
                required
                isClearable
                name="model"
                placeholder="Select or Create"
                value={model}
                onChange={(value) => setModel(value)}
                components={{
                  DropdownIndicator: () => null,
                  IndicatorSeparator: () => null,
                }}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Features?.ModelNumbers}</span>
            </div>

            <div className="mt-3">
              <label>Firmware Version</label>
              <CreatableSelect
                isMulti
                required
                isClearable
                name="firmwareVersions"
                placeholder="Select or Create"
                value={firmwareVersions}
                onChange={(value) => setFirmwareVersions(value)}
                components={{
                  DropdownIndicator: () => null,
                  IndicatorSeparator: () => null,
                }}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Features?.FirmwareVersions}</span>
            </div>

          </div>

          <div className="col-md-12 col-lg-6">

            <div>
              <label>Color</label>
              <CreatableSelect
                isMulti
                required
                isClearable
                name="color"
                placeholder="Select or Create"
                value={color}
                onChange={(value) => setColor(value)}
                options={colors}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Features?.Colors}</span>
            </div>

            <div className="mt-3">
              <label>Notes</label>
              <input
                type="text"
                name="notes"
                className="form-control"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              ></input>
              <span style={{ color: "#dc3545" }}>{errors?.Features?.Notes}</span>
            </div>

          </div>

          <button
            type="submit"
            className="btn btn-success btn-block center w-75 mt-5"
            disabled={loading}
          >
            {loading && <i className="fas fa-spinner fa-spin"></i>}
            {loading && <span> Saving</span>}
            {!loading && <span> Submit</span>}
          </button>

        </form>
        <br />
      </Modal.Body>
    </Modal>
  );
};

export default HardwareEdit;