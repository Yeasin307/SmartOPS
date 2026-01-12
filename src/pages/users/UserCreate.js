import { useState, useEffect } from "react";
import Select from "react-select";
import { Modal } from "react-bootstrap";
import { post } from "../../utils/httpHelper";
import getRoles from "../../assets/data/roles/roles.json";
import useAuth from "../../hooks/useAuth";

const UserCreate = ({
  showCreate,
  setShowCreate,
  users,
  setUsers
}) => {
  const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
  const [roles, setRoles] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const [roleGuid, setRoleGuid] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      // const res = await get("/api/Role/GetAll");
      setRoles(getRoles.data);
    })();
  }, []);

  const roleOps = [];

  roles.forEach(role => {
    const obj = {};
    obj["label"] = role.name;
    obj["value"] = role.guid;

    roleOps.push(obj);
  });

  const create = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await post("/api/Users/Create",
        {
          name,
          email,
          designation,
          roleGuid: roleGuid.value
        });
      if (res?.success === true) {
        setLoading(false);
        setShowCreate(false);
        setUsers([res.data, ...users]);
        setColor("info");
        setSeverity("success");
        setAlertMessage("User Created Successfully");
        setAlert(true);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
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
        Create New User
      </Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>

        <form onSubmit={create}>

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
            <label>Designation</label><code>*</code>
            <input
              required
              type="text"
              className="form-control"
              placeholder="Designation"
              onChange={(e) => setDesignation(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.Designation}</span>
          </div>

          <div className="form-group">
            <label>Roles</label><code>*</code>
            <Select
              required
              placeholder="Select Role"
              options={roleOps}
              closeMenuOnSelect
              onChange={(value) => { setRoleGuid(value) }}
            />
            <span className='font-italic text-danger small'>{errors?.RoleGuid}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-flat"
            disabled={loading}
          >
            {loading && (<i className="fas fa-spinner fa-spin"></i>)}
            {loading && <span> Creating</span>}
            {!loading && <span> Create</span>}
          </button>

        </form>

      </Modal.Body>
    </Modal>
  );
};

export default UserCreate;
