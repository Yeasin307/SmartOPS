import { useState, useEffect } from "react";
import { Typography, Breadcrumbs } from '@mui/material';
import { Link } from "react-router-dom";
import { Modal } from "react-bootstrap";
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import useAuth from "../../hooks/useAuth";
import usePermissions from "../../hooks/usePermissions";
import RoleCreate from "./RoleCreate";
import RoleEdit from "./RoleEdit";
// import { get } from "../../utils/httpHelper";
import getRoles from "../../assets/data/roles/roles.json";
import getRole from "../../assets/data/roles/role.json";
import getPermissions from "../../assets/data/permissions/my-permissions.json";
import Loader from "../../assets/images/infinity.gif";

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const selectedPermissions = [];
  const [role, setRole] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const { myPermissions } = useAuth();
  const {
    company,
    companyType,
    contacts,
    project,
    projectType,
    task,
    taskAdmin,
    sla,
    slaAdmin,
    hardware,
    integration,
    projectFeatures,
    projectContacts,
    taskWorkflow,
    userManagement,
    externalStakeholders,
    projectTeam
  } = usePermissions(permissions);

  useEffect(() => {
    let timer;
    (async () => {
      document.title = "Roles";
      showLoader();
      // const permissionsRes = await get('/api/Permissions/GetAll');
      // const RolesRes = await get("/api/Role/GetAll");
      setPermissions(getPermissions.data);
      setRoles(getRoles.data);
      timer = setTimeout(() => {
        hideLoader();
      }, 1000);
    })();

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showEditModal = async (guid) => {
    setShow(true);
    setLoading(true);
    // const res = await get(`/api/Role/${guid}`);
    setRole(getRole.data);
    setLoading(false);
  }

  return (
    <div>
      {loader}
      <Breadcrumbs
        aria-label="breadcrumb"
        sx={{
          color: 'black',
          backgroundColor: '#d1e0e0',
          height: '36px',
          padding: '8px'
        }}
      >
        <Link
          to="/"
          style={{ color: 'black', fontWeight: 'bold' }}
        >
          Home
        </Link>
        <Typography
          sx={{ color: 'black' }}
        >
          Foundation
        </Typography>
        <Typography
          sx={{ color: 'black' }}
        >
          User Management
        </Typography>
        <Typography
          sx={{ color: 'black' }}
        >
          Roles
        </Typography>
      </Breadcrumbs>

      {/* Main content */}
      <div className="container-fluid mt-3">
        <div className="row gx-5">

          <div className="col-4">
            <div
              className="card"
              style={{ maxHeight: '80vh', overflowY: 'scroll', overflowX: 'hidden' }}
              hidden={!myPermissions.some(i => i.name === "ReadRole")}
            >
              <div className="card-body">
                <table className="table table-hover table-sm">
                  <tbody>
                    {roles.map(role =>
                      <tr key={role.guid}>
                        <td>{role.name}</td>
                        <td>
                          <button
                            className="btn btn-xs btn-primary"
                            onClick={() => showEditModal(role.guid)}
                            hidden={!myPermissions.some(i => i.name === "UpdateRole")}
                          >
                            <i className="fas fa fa-edit" />
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-8">
            <div
              className="card"
              style={{ maxHeight: '80vh', overflowY: 'scroll', overflowX: 'hidden' }}
              hidden={!myPermissions.some(i => i.name === "CreateRole")}
            >
              {permissions.length > 0 &&
                <RoleCreate
                  roles={roles}
                  setRoles={setRoles}
                  selectedPermissions={selectedPermissions}
                  company={company}
                  companyType={companyType}
                  contacts={contacts}
                  project={project}
                  projectType={projectType}
                  task={task}
                  taskAdmin={taskAdmin}
                  sla={sla}
                  slaAdmin={slaAdmin}
                  hardware={hardware}
                  integration={integration}
                  projectFeatures={projectFeatures}
                  projectContacts={projectContacts}
                  taskWorkflow={taskWorkflow}
                  userManagement={userManagement}
                  externalStakeholders={externalStakeholders}
                  projectTeam={projectTeam}
                />}
            </div>
          </div>
        </div>
      </div>

      {show &&
        <Modal
          show={show}
          className="pt-5 pb-2"
          style={{ zIndex: '1201' }}
          size="xl"
          backdrop="static"
          onHide={() => setShow(false)}
        >

          <Modal.Header closeButton>{!loading && `Update Role : ${role.name}`}</Modal.Header>

          <Modal.Body style={{ overflow: "visible" }}>

            {loading && <img src={Loader} className="center" alt="" />}

            {!loading &&
              < div className="container-fluid p-4" >
                <RoleEdit
                  setShow={setShow}
                  role={role}
                  selectedPermissions={role?.rolePermissions?.map(role => role.permissionGuid)}
                  setRoles={setRoles}
                  company={company}
                  companyType={companyType}
                  contacts={contacts}
                  project={project}
                  projectType={projectType}
                  task={task}
                  taskAdmin={taskAdmin}
                  sla={sla}
                  slaAdmin={slaAdmin}
                  hardware={hardware}
                  integration={integration}
                  projectFeatures={projectFeatures}
                  projectContacts={projectContacts}
                  taskWorkflow={taskWorkflow}
                  userManagement={userManagement}
                  externalStakeholders={externalStakeholders}
                  projectTeam={projectTeam}
                />
              </div>}
          </Modal.Body>
        </Modal>
      }

    </div >
  );
};

export default Roles;