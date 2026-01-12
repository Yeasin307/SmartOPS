import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import MaterialReactTable from 'material-react-table';
import { ListItemIcon, MenuItem, Breadcrumbs, Typography, Snackbar, Alert } from "@mui/material";
import { Edit, CheckCircle } from '@mui/icons-material';
import { Button, Modal } from "react-bootstrap";
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { put } from "../../utils/httpHelper";
import ProjectTypeCreate from "./ProjectTypeCreate";
import ProjectTypeEdit from "./ProjectTypeEdit";
import useAuth from "../../hooks/useAuth";
import getProjectTypes from "../../assets/data/project/project-types.json";

const ProjectTypes = () => {
  const { myPermissions } = useAuth();
  const [types, setTypes] = useState([]);
  const [type, setType] = useState({});
  const [contentGuid, setContentGuid] = useState("");
  const [formType, setFormType] = useState("create");
  const [modalSize, setModalSize] = useState("lg");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const [modalTitle, setModalTitle] = useState("");
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [alert, setAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  useEffect(() => {
    let timer;
    (async () => {
      document.title = "Project Types";
      showLoader();
      // const res = await get("/api/ProjectType/GetAll");
      setTypes(getProjectTypes.data);
      timer = setTimeout(() => {
        hideLoader();
      }, 1000);

      return () => clearTimeout(timer);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const editProjectType = (row) => {
    setContentGuid(row.guid);
    setFormType("edit");
    setModalSize("lg");
    setModalTitle(`Update Project Type : ${row.type}`);
    setModalIsOpen(true);
  };

  const createProjectType = () => {
    setFormType("create");
    setModalSize("lg");
    setModalTitle("Create New Project Type");
    setModalIsOpen(true);
  };

  const changeActiveStatus = (row) => {
    setType(row);
    setConfirmationModalOpen(true);
  }

  const handleChangeActiveStatus = () => {
    put(`/api/ProjectType/${type?.guid}/updateStatus`, {})
      .then((res) => {
        if (res?.success === true) {
          setConfirmationModalOpen(false);
          setAlertMessage("Updated Status Successfully");
          setAlert(true);
          const updatedTypes = types.map(tp => {
            if (tp.guid === type?.guid) {
              tp.isActive = !tp.isActive;
            }
            return tp;
          });
          setTypes(updatedTypes);
        }
      })
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'type',
        header: 'PROJECT TYPE',
        size: 150
      },
      {
        accessorKey: 'description',
        header: 'DESCRIPTION',
        size: 450
      },
      {
        accessorKey: 'isActive',
        header: 'STATUS',
        size: 100,
        muiTableHeadCellProps: {
          align: 'center',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
        Cell: ({ row }) => (
          <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
        )
      }
    ], []);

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
          Project Types
        </Typography>
      </Breadcrumbs>

      {/* Main content */}
      <div className="text-right my-2">
        <button
          onClick={() => createProjectType()}
          className="btn btn-sm btn-primary"
          hidden={!myPermissions.some(i => i.name === "CreateProjectType")}
        >
          <i className="fas fa fa-plus"> </i> CREATE NEW
        </button>
      </div>

      <Modal
        size={modalSize}
        show={modalIsOpen}
        onHide={() => setModalIsOpen(false)}
        className="pt-5 pb-2"
        backdrop="static"
        style={{ zIndex: '1201' }}
      >
        <Modal.Header closeButton>{modalTitle}</Modal.Header>
        <Modal.Body>
          {formType === "create" ?
            <ProjectTypeCreate
              types={types}
              setTypes={setTypes}
              setModalIsOpen={setModalIsOpen}
              setAlert={setAlert}
              setAlertMessage={setAlertMessage}
            />
            : formType === "edit" ?
              <ProjectTypeEdit
                contentGuid={contentGuid}
                types={types}
                setTypes={setTypes}
                setModalIsOpen={setModalIsOpen}
                setAlert={setAlert}
                setAlertMessage={setAlertMessage}
              />
              : null}
        </Modal.Body>
      </Modal>

      {myPermissions.some(i => i.name === "ReadProjectType") &&
        <MaterialReactTable
          columns={columns}
          data={types}
          enableColumnFilterModes
          enableColumnOrdering
          enablePinning
          enableRowActions={myPermissions.some(i => i.name === "UpdateProjectType")}
          enableStickyHeader
          enableStickyFooter
          positionActionsColumn="last"
          muiTableContainerProps={{ sx: { maxHeight: '750px' } }}
          getRowId={(row) => row.guid}
          muiTablePaginationProps={{
            rowsPerPageOptions: [10, 20, 50, 100]
          }}
          initialState={{
            showColumnFilters: false,
            pagination: { pageSize: 20, pageIndex: 0 }
          }}
          renderRowActionMenuItems={({ row, closeMenu }) => [
            <MenuItem
              key={0}
              onClick={async () => {
                await closeMenu();
                editProjectType(row.original);
              }}
              sx={{ m: 0 }}
            >
              <ListItemIcon>
                <Edit sx={{ color: 'blue' }} />
              </ListItemIcon>
              Edit Project Type
            </MenuItem>,
            <MenuItem
              key={1}
              onClick={async () => {
                await closeMenu();
                changeActiveStatus(row.original);
              }}
              sx={{ m: 0 }}
            >
              <ListItemIcon>
                <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
              </ListItemIcon>
              Change Status
            </MenuItem>
          ]}
        />
      }

      <Modal
        size="sm"
        show={confirmationModalOpen}
        className="my-5 py-5"
        backdrop='static'
        style={{ zIndex: '1201' }}
      >

        <Modal.Body className="text-center">
          <Typography variant="h6">Are you sure to {type?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
          <CheckCircle
            sx={{ color: type?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
          />
        </Modal.Body>

        <Modal.Footer className="border-top-0 center mt-0 pt-0">
          <Button
            variant="secondary"
            style={{ width: '100px' }}
            onClick={() => setConfirmationModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            style={{ width: '100px' }}
            onClick={() => handleChangeActiveStatus()}
          >
            Yes
          </Button>
        </Modal.Footer>
      </Modal>

      <Snackbar
        open={alert}
        onClose={() => setAlert(false)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        autoHideDuration={10000}
      >
        <Alert
          onClose={() => setAlert(false)}
          severity="success"
          color="info"
        >
          {alertMessage}
        </Alert>
      </Snackbar>

    </div>
  );
};

export default ProjectTypes;