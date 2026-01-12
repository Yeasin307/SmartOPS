import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Select from "react-select";
import MaterialReactTable from 'material-react-table';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { ListItemIcon, MenuItem, Breadcrumbs, Typography, Snackbar, Alert } from "@mui/material";
import { Button, Modal } from "react-bootstrap";
import Moment from "react-moment";
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { post, put } from "../../utils/httpHelper";
import getIntegrations from "../../assets/data/integrations/integrations.json";
import getCompanies from "../../assets/data/company/companies.json";
import IntegrationEdit from "./IntegrationEdit";
import useAuth from "../../hooks/useAuth";

const Integrations = () => {
  const { myPermissions } = useAuth();
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const [loading, setLoading] = useState(false);
  const [integrations, setIntegrations] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState(null);
  const [business, setBusiness] = useState("");
  const [vendors, setVendors] = useState([]);
  const [application, setApplication] = useState(null);
  const [errors, setErrors] = useState({});
  const [editShow, setEditShow] = useState(false);
  const [integrationItem, setIntegrationItem] = useState({});
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [alert, setAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  useEffect(() => {
    let timer;
    (async () => {
      document.title = "Integrations";
      showLoader();
      // const integrationsRes = await get('/api/IntegrationItem/GetAll');
      // const companiesRes = await get('/api/Company/GetAll');
      setIntegrations(getIntegrations.data);
      setCompanies(getCompanies.data);
      timer = setTimeout(() => {
        hideLoader();
      }, 1000);
    })();

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const vendorOptions = [];

  companies.forEach(cp => {
    const obj = {};
    if (!cp?.companyType?.isADeveloper) {
      obj["label"] = cp?.name;
      obj["value"] = cp?.guid;
      vendorOptions.push(obj);
    }
  });

  const typeOptions = [
    {
      label: "BOTH",
      value: "BOTH"
    },
    {
      label: "HARDWARE",
      value: "HARDWARE"
    },
    {
      label: "SOFTWARE",
      value: "SOFTWARE"
    }
  ];

  const applicationOptions = [
    {
      label: "InSuite",
      value: "InSuite"
    },
    {
      label: "Community",
      value: "Community"
    },
    {
      label: "Both",
      value: "Both"
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await post('/api/IntegrationItem/Create',
        {
          description: name,
          integrationType: type?.value,
          businessArrangement: business,
          vendors,
          application: application?.value
        });
      if (res?.success === true) {
        setIntegrations([res.data, ...integrations]);
        setLoading(false);
        setAlertMessage("Added Integrations Successfully");
        setAlert(true);
        setErrors({});
        setName("");
        setType(null);
        setBusiness("");
        setVendors([]);
        setApplication(null);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
    }
  };

  const edit = (data) => {
    setIntegrationItem(data);
    setEditShow(!editShow);
  };

  const changeActiveStatus = (data) => {
    setIntegrationItem(data);
    setConfirmationModalOpen(true);
  }

  const handleChangeActiveStatus = () => {
    put(`/api/IntegrationItem/${integrationItem?.guid}/updateStatus`, {})
      .then((res) => {
        if (res?.success === true) {
          setConfirmationModalOpen(false);
          setAlertMessage("Updated Status Successfully");
          setAlert(true);
          const updatedIntegrations = integrations.map(int => {
            if (int.guid === integrationItem?.guid) {
              int.isActive = !int.isActive;
            }
            return int;
          });
          setIntegrations(updatedIntegrations);
        }
      })
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'code',
        header: 'CODE',
        size: 100
      },
      {
        accessorKey: 'description',
        header: 'INTEGRATION',
        size: 150
      },
      {
        accessorKey: 'integrationType',
        header: 'TYPE',
        size: 150
      },
      {
        accessorKey: 'vendors',
        header: 'TOTAL SUPPLIERS',
        size: 150,
        muiTableHeadCellProps: {
          align: 'center',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
        Cell: ({ row }) => (row?.original?.vendors?.length)
      },
      {
        accessorKey: 'businessArrangement',
        header: 'BUSINESS ARRANGEMENT',
        size: 150
      },
      {
        accessorKey: 'isActive',
        header: 'STATUS',
        size: 100,
        muiTableHeadCellProps: {
          align: 'center'
        },
        muiTableBodyCellProps: {
          align: 'center'
        },
        Cell: ({ row }) => (
          <CheckCircleIcon sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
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
          Integrations
        </Typography>
      </Breadcrumbs>

      {/* Main Content */}
      <div className="content mt-3">
        <form
          className="row"
          id="create"
          onSubmit={handleSubmit}
          hidden={!myPermissions.some(i => i.name === "CreateIntegration")}
        >
          <div className="col-md-2">
            <label>Integration</label>
            <input
              required
              className="form-control"
              type="text"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            ></input>
            <span style={{ color: "#dc3545" }}>
              {errors?.Description}
            </span>
          </div>

          <div
            className="col-md-2"
            style={{ zIndex: 99 }}
          >
            <label>Type</label>
            <Select
              name="type"
              options={typeOptions}
              value={type}
              onChange={(value) => setType(value)}
            />
            <span style={{ color: "#dc3545" }}>
              {errors?.IntegrationType}
            </span>
          </div>

          <div className="col-md-2">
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

          <div
            className="col-md-3"
            style={{ zIndex: 99 }}
          >
            <label>Manufacturer</label>
            <Select
              name="vendor"
              isMulti
              options={vendorOptions}
              value={vendors}
              onChange={(value) => setVendors(value)}
            />
            <span style={{ color: "#dc3545" }}>
              {errors?.Vendors}
            </span>
          </div>

          <div
            className="col-md-2"
            style={{ zIndex: 99 }}
          >
            <label>Application</label>
            <Select
              name="application"
              options={applicationOptions}
              value={application}
              onChange={(value) => setApplication(value)}
            />
            <span style={{ color: "#dc3545" }}>
              {errors?.Application}
            </span>
          </div>

          <div className="col-md-1">
            <label style={{ color: "white" }}>Submit</label>
            <button
              type="submit"
              className="btn btn-success btn-block btn-flat"
              disabled={loading}
            >
              {loading && (
                <i className="fas fa-spinner fa-spin"></i>
              )}
              {loading && <span> Saving</span>}
              {!loading && <span> Submit</span>}
            </button>
          </div>
        </form>

        <br />

        {myPermissions.some(i => i.name === "ReadIntegration") &&
          <MaterialReactTable
            columns={columns}
            data={integrations}
            enableColumnFilterModes
            enableColumnOrdering
            enablePinning
            enableRowActions={myPermissions.some(i => i.name === "UpdateIntegration")}
            enableStickyHeader
            enableStickyFooter
            positionActionsColumn="last"
            getRowId={(row) => row.guid}
            muiTableContainerProps={{ sx: { maxHeight: '700px' } }}
            muiTablePaginationProps={{
              rowsPerPageOptions: [10, 20, 50, 100]
            }}
            initialState={{
              showColumnFilters: false,
              pagination: { pageSize: 100, pageIndex: 0 }
            }}
            renderDetailPanel={({ row }) => (
              <ExpandedComponent data={row.original} />
            )}
            renderRowActionMenuItems={({ row, closeMenu }) => [
              <MenuItem
                key={1}
                onClick={async () => {
                  await closeMenu();
                  edit(row.original);
                }}
                sx={{ m: 0 }}
              >
                <ListItemIcon>
                  <EditIcon sx={{ color: 'blue' }} />
                </ListItemIcon>
                Edit Integration
              </MenuItem>,
              <MenuItem
                key={2}
                onClick={async () => {
                  await closeMenu();
                  changeActiveStatus(row.original);
                }}
                sx={{ m: 0 }}
              >
                <ListItemIcon>
                  <CheckCircleIcon sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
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
            <Typography variant="h6">Are you sure to {integrationItem?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
            <CheckCircleIcon
              sx={{ color: integrationItem?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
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

        {editShow &&
          <IntegrationEdit
            show={editShow}
            setShow={setEditShow}
            integrationItem={integrationItem}
            vendorOptions={vendorOptions}
            typeOptions={typeOptions}
            applicationOptions={applicationOptions}
            integrations={integrations}
            setIntegrations={setIntegrations}
            setAlert={setAlert}
            setAlertMessage={setAlertMessage}
          />}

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
    </div >
  );
};

export default Integrations;

const ExpandedComponent = ({ data }) => (
  <pre>
    <table className="table borderless">
      <tbody>
        <tr className="row">
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Vendors</b>
          </td>
          <td className="col-3">
            <ul>
              {data?.vendors?.map(vd => <li key={vd.value}>{vd.label}</li>)}
            </ul>
          </td>
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Application</b>
          </td>
          <td className="col-3">{data.application}</td>
        </tr>
        <tr className="row">
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Created At</b>
          </td>
          <td className="col-3">
            {data?.createdAt && <Moment format="DD MMM YYYY H:mm:ss">{data.createdAt}</Moment>}
          </td>
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Created By</b>
          </td>
          <td className="col-3">{data?.createdByUser.name}</td>
        </tr>
        <tr className="row">
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Updated At</b>
          </td>
          <td className="col-3">
            {data?.updatedAt && <Moment format="DD MMM YYYY H:mm:ss">{data.updatedAt}</Moment>}
          </td>
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Updated By</b>
          </td>
          <td className="col-3">{data?.updatedByUser.name}</td>
        </tr>
      </tbody>
    </table>
  </pre>
);
