import { useState, useEffect } from "react";
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import Select from "react-select";
import { Modal } from "react-bootstrap";
import useAuth from "../../hooks/useAuth";
import { put } from "../../utils/httpHelper";
import getRoles from "../../assets/data/roles/roles.json";
import Loader from "../../assets/images/infinity.gif";

const UserEdit = ({
  showEdit,
  setShowEdit,
  user,
  users,
  setUsers
}) => {
  const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
  const [roles, setRoles] = useState([]);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role ? { label: `${user.role.name}`, value: `${user.role.guid}` } : null);
  const [designation, setDesignation] = useState(user.designation);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loader, showLoader, hideLoader] = useFullPageLoader();

  useEffect(() => {
    (async () => {
      showLoader();
      // const res = await get("/api/Role/GetAll");
      setRoles(getRoles.data);
      hideLoader();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const roleOps = [];

  roles.forEach(role => {
    const obj = {};
    obj["label"] = role.name;
    obj["value"] = role.guid;

    roleOps.push(obj);
  });

  const update = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await put(`/api/Users/${user.guid}/Update`,
        {
          guid: user.guid,
          name,
          email,
          designation,
          roleGuid: role.value
        });
      if (res?.success === true) {
        setLoading(false);
        setShowEdit(false);
        setColor("info");
        setSeverity("success");
        setAlertMessage("Updated User Successfully");
        setAlert(true);
        const updatedUsers = users.map(us => {
          if (us.guid === user.guid) {
            us.name = name;
            us.email = email;
            us.designation = designation;
            us.role.name = role.label;
          }
          return us;
        });
        setUsers(updatedUsers);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
    }
  };

  return (
    <Modal
      show={showEdit}
      className="pt-5 pb-2"
      style={{ zIndex: '1201' }}
      size="lg"
      backdrop="static"
      onHide={() => setShowEdit(false)}
    >

      <Modal.Header closeButton>
        Update User : {user.name}
      </Modal.Header>

      <Modal.Body style={{ overflow: "visible" }}>

        {loader && <img src={Loader} className="center" alt="" />}

        {!loader &&
          <form onSubmit={update}>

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
              <label>Designation</label><code>*</code>
              <input
                required
                type="text"
                className="form-control"
                placeholder="Designation"
                value={designation}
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
                value={role}
                onChange={(value) => { setRole(value) }}
              />
              <span className='font-italic text-danger small'>{errors?.RoleGuid}</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-flat"
              disabled={loading}
            >
              {loading && (<i className="fas fa-spinner fa-spin"></i>)}
              {loading && <span> Updating</span>}
              {!loading && <span> Update</span>}
            </button>

          </form>}

      </Modal.Body>

    </Modal>
  );
};

export default UserEdit;
