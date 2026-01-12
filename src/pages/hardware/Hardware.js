import { useState, useEffect, useMemo } from "react";
import MaterialReactTable from 'material-react-table';
import { ListItemIcon, MenuItem, Typography, Breadcrumbs, Snackbar, Alert } from '@mui/material';
import { Button, Modal } from "react-bootstrap";
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Link } from "react-router-dom";
import Moment from "react-moment";
import CreatableSelect from "react-select/creatable";
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { post, put } from "../../utils/httpHelper";
import getHardware from "../../assets/data/hardware/hardware.json";
import HardwareEdit from "./HardwareEdit";
import useAuth from "../../hooks/useAuth";

const Hardware = () => {
  const { myPermissions } = useAuth();
  const [hardware, setHardware] = useState([]);
  const [hardwareItem, setHardwareItem] = useState({});
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [model, setModel] = useState([]);
  const [firmwareVersions, setFirmwareVersions] = useState([]);
  const [color, setColor] = useState([]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [editShow, setEditShow] = useState(false);
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [alert, setAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  useEffect(() => {
    let timer;
    (async () => {
      document.title = "Hardware";
      showLoader();
      // const res = await get(`/api/Hardware/GetAll`);
      setHardware(getHardware.data);
      timer = setTimeout(() => {
        hideLoader();
      }, 1000);
    })();

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const colorOps = [];

  hardware?.forEach(hd => {
    hd?.colors?.forEach(cl => {
      const obj = {};
      obj["label"] = cl;
      obj["value"] = cl;
      colorOps.push(obj);
    });
  });

  const uniqueColors = [
    ...new Map(
      colorOps
        .sort((a, b) => (a.value > b.value ? 1 : -1))
        .map((item) => [item["value"], item])
    ).values()
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await post('/api/Hardware/Create',
        {
          name,
          modelNumbers: model.map(mod => mod.value),
          firmwareVersions: firmwareVersions.map(version => version.value),
          colors: color.map(col => col.value),
          notes
        });
      if (res?.success === true) {
        setLoading(false);
        e.target.reset();
        setModel([]);
        setFirmwareVersions([]);
        setColor([]);
        setErrors({});
        setHardware([res.data, ...hardware]);
        setAlertMessage("Created Hardware Successfully");
        setAlert(true);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
    }
  };

  const edit = (data) => {
    setHardwareItem(data);
    setEditShow(!editShow);
  };

  const changeActiveStatus = (data) => {
    setHardwareItem(data);
    setConfirmationModalOpen(true);
  }

  const handleChangeActiveStatus = () => {
    put(`/api/Hardware/${hardwareItem?.guid}/updateStatus`, {})
      .then((res) => {
        if (res?.success === true) {
          setConfirmationModalOpen(false);
          setAlertMessage("Updated Status Successfully");
          setAlert(true);
          const updatedHardWare = hardware.map(hw => {
            if (hw.guid === hardwareItem?.guid) {
              hw.isActive = !hw.isActive;
            }
            return hw;
          });
          setHardware(updatedHardWare);
        }
      })
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'code',
        header: 'CODE'
      },
      {
        accessorKey: 'name',
        header: 'NAME'
      },
      {
        accessorKey: 'modelNumbers',
        header: 'MODEL NO',
        muiTableHeadCellProps: {
          align: 'center',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
        Cell: ({ row }) => (row?.original?.modelNumbers?.length)
      },
      {
        accessorKey: 'firmwareVersions',
        header: 'FIRMWARE NO',
        muiTableHeadCellProps: {
          align: 'center',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
        Cell: ({ row }) => (row?.original?.firmwareVersions?.length)
      },
      {
        accessorKey: 'colors',
        header: 'COLOR NO',
        muiTableHeadCellProps: {
          align: 'center',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
        Cell: ({ row }) => (row?.original?.colors?.length)
      },
      {
        accessorKey: 'isActive',
        header: 'STATUS',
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
          Hardware
        </Typography>
      </Breadcrumbs>

      {/* Main Content */}
      <div className="content mt-3">
        <form
          id="create"
          onSubmit={handleSubmit}
          hidden={!myPermissions.some(i => i.name === "CreateHardware")}
        >

          <div className="row">
            <div className="col-md-4">
              <label>Name<code>*</code></label>
              <input
                required
                name="name"
                type="text"
                className="form-control"
                placeholder="Hardware Name"
                onChange={(e) => setName(e.target.value)}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Name}</span>
            </div>

            <div className="col-md-4">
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
                  IndicatorSeparator: () => null
                }}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Features?.ModelNumbers}</span>
            </div>

            <div className="col-md-4">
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
                  IndicatorSeparator: () => null
                }}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Features?.FirmwareVersions}</span>
            </div>
          </div>

          <div className="row">
            <div
              className="col-md-4"
              style={{ paddingTop: "15px", zIndex: 99 }}
            >
              <label>Color</label>
              <CreatableSelect
                isMulti
                required
                isClearable
                name="color"
                placeholder="Select or Create"
                value={color}
                onChange={(value) => setColor(value)}
                options={uniqueColors}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Features?.Colors}</span>
            </div>

            <div
              className="col-md-4"
              style={{ paddingTop: "15px" }}
            >
              <label>Notes</label>
              <input
                name="notes"
                type="text"
                className="form-control"
                onChange={(e) => setNotes(e.target.value)}
              ></input>
              <span style={{ color: "#dc3545" }}>{errors?.Features?.Notes}</span>
            </div>

            <div
              className="col-md-4"
              style={{ paddingTop: "15px" }}
            >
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
          </div>
        </form>

        <br />

        {myPermissions.some(i => i.name === "ReadHardware") &&
          <MaterialReactTable
            columns={columns}
            data={hardware}
            enableColumnFilterModes
            enableColumnOrdering
            enablePinning
            enableRowActions={myPermissions.some(i => i.name === "UpdateHardware")}
            enableStickyHeader
            enableStickyFooter
            positionActionsColumn="last"
            getRowId={(row) => row.guid}
            enableColumnResizing
            columnResizeMode="onChange"
            muiTableContainerProps={{ sx: { maxHeight: '600px' } }}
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
                Edit Hardware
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
            <Typography variant="h6">Are you sure to {hardwareItem?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
            <CheckCircleIcon
              sx={{ color: hardwareItem?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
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
          < HardwareEdit
            show={editShow}
            setShow={setEditShow}
            hardware={hardware}
            setHardware={setHardware}
            hardwareItem={hardwareItem}
            colors={uniqueColors}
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
    </div>
  );
};

export default Hardware;

const ExpandedComponent = ({ data }) => (
  <pre>
    <table className="table borderless">
      <tbody>
        <tr className="row">
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Model Numbers</b>
          </td>
          <td className="col-3">
            <ul>
              {data?.modelNumbers?.map((model, index) => <li key={index}>{model}</li>)}
            </ul>
          </td>
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Firmware Versions</b>
          </td>
          <td className="col-3">
            <ul>
              {data?.firmwareVersions?.map((firmware, index) => <li key={index}>{firmware}</li>)}
            </ul>
          </td>
        </tr>
        <tr className="row">
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Colors</b>
          </td>
          <td className="col-3">
            <ul>
              {data?.colors?.map((color, index) => <li key={index}>{color}</li>)}
            </ul>
          </td>
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Notes</b>
          </td>
          <td className="col-3">{data.notes}</td>
        </tr>
        <tr className="row">
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Created At</b>
          </td>
          <td className="col-3">
            {data?.createdAt && <Moment format="DD MMM YYYY H:mm:ss">{data?.createdAt}</Moment>}
          </td>
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Created By</b>
          </td>
          <td className="col-3">{data?.createdBy?.name}</td>
        </tr>
        <tr className="row">
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Updated At</b>
          </td>
          <td className="col-3">
            {data?.updatedAt && <Moment format="DD MMM YYYY H:mm:ss">{data?.updatedAt}</Moment>}
          </td>
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Updated By</b>
          </td>
          <td className="col-3">{data?.updatedBy?.name}</td>
        </tr>
      </tbody>
    </table>
  </pre>
);