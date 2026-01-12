import { useState, useEffect, useMemo } from "react";
import MaterialReactTable from 'material-react-table';
import { ListItemIcon, MenuItem, Typography, Breadcrumbs } from '@mui/material';
import { CheckCircle, Edit } from '@mui/icons-material';
import { Link } from "react-router-dom";
import { Button, Modal } from "react-bootstrap";
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { put } from "../../utils/httpHelper";
import getCompanyTypes from "../../assets/data/company/company-types.json";
import EditForm from "./CompanyTypeEdit";
import CreateForm from "./CompanyTypeCreate";
import useAuth from "../../hooks/useAuth";

const CompanyTypes = () => {
  const { myPermissions, setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
  const [companyTypes, setCompanyTypes] = useState([]);
  const [companyType, setCompanyType] = useState({});
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const [formType, setFormType] = useState("");
  const [contentGuid, setContentGuid] = useState("");

  useEffect(() => {
    let timer;
    (async () => {
      document.title = "Company Types";
      showLoader();
      // const res = await get('/api/CompanyTypes/GetAll');
      setCompanyTypes(getCompanyTypes.data);
      timer = setTimeout(() => {
        hideLoader();
      }, 1000);
    })();

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setModalForm = () => {
    setModalTitle("Create Company Type");
    setFormType("create");
    setModalIsOpen(true);
  };

  const setModalContent = (row) => {
    setModalTitle(`Update Company Type : ${row.type}`);
    setContentGuid(row.guid);
    setFormType("edit");
    setModalIsOpen(true);
  };

  const changeActiveStatus = (row) => {
    setCompanyType(row);
    setConfirmationModalOpen(true);
  }

  const handleChangeActiveStatus = () => {
    put(`/api/CompanyTypes/${companyType?.guid}/updateStatus`, {})
      .then((res) => {
        if (res?.success === true) {
          setConfirmationModalOpen(false);
          setColor("info");
          setSeverity("success");
          setAlertMessage("Updated Status Successfully");
          setAlert(true);
          const updatedCompanyTypes = companyTypes.map(compType => {
            if (compType.guid === companyType?.guid) {
              compType.isActive = !compType.isActive;
            }
            return compType;
          });
          setCompanyTypes(updatedCompanyTypes);
        }
      })
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'type',
        header: 'COMPANY TYPE',
        size: 150
      },
      {
        accessorKey: 'description',
        header: 'DESCRIPTION',
        size: 300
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
          Company Types
        </Typography>
      </Breadcrumbs>

      <div className="text-right my-2">
        <button
          onClick={() => setModalForm()}
          className="btn btn-sm btn-primary"
          hidden={!myPermissions.some(i => i.name === "CreateCompanyType")}
        >
          <i className="fas fa fa-plus"> </i> CREATE NEW
        </button>
      </div>

      <Modal
        size="lg"
        show={modalIsOpen}
        backdrop="static"
        className="my-5 py-5"
        style={{ zIndex: '1201' }}
        onHide={() => setModalIsOpen(false)}
      >
        <Modal.Header closeButton>{modalTitle}</Modal.Header>
        <Modal.Body>
          {formType === "create" ? (
            <CreateForm
              setModalIsOpen={setModalIsOpen}
              companyTypes={companyTypes}
              setCompanyTypes={setCompanyTypes}
            />
          ) : (
            <EditForm
              guid={contentGuid}
              setModalIsOpen={setModalIsOpen}
              companyTypes={companyTypes}
              setCompanyTypes={setCompanyTypes}
            />
          )}
        </Modal.Body>
      </Modal>

      {myPermissions.some(i => i.name === "ReadCompanyType") &&
        <MaterialReactTable
          columns={columns}
          data={companyTypes}
          enableColumnFilterModes
          enableColumnOrdering
          enablePinning
          enableRowActions={myPermissions.some(i => i.name === "UpdateCompanyType")}
          enableStickyHeader
          enableStickyFooter
          positionActionsColumn="last"
          getRowId={(row) => row.guid}
          muiTableContainerProps={{ sx: { maxHeight: '750px' } }}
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
                setModalContent(row.original);
              }}
              sx={{ m: 0 }}
            >
              <ListItemIcon>
                <Edit sx={{ color: 'blue' }} />
              </ListItemIcon>
              Edit Company Type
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
        />}

      <Modal
        size="sm"
        show={confirmationModalOpen}
        className="my-5 py-5"
        backdrop='static'
        style={{ zIndex: '1201' }}
      >

        <Modal.Body className="text-center">
          <Typography variant="h6">Are you sure to {companyType?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
          <CheckCircle
            sx={{ color: companyType?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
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

    </div >
  );
};

export default CompanyTypes;