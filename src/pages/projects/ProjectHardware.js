import { useState, useEffect, useMemo } from "react";
import { Box, Button, IconButton, Tooltip } from "@mui/material";
import MaterialReactTable from 'material-react-table';
import { toast } from "react-toastify";
import Select from "react-select";
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import { get, post, put, del } from '../../utils/httpHelper';
import loader from "../../assets/images/ajux-loader.gif";
import ProjectHardwareEdit from "./ProjectHardwareEdit";
import useAuth from "../../hooks/useAuth";
import getHardware from '../../assets/data/hardware/hardware.json';
import getProjectHardware from '../../assets/data/project/project-hardware.json';

const ProjectHardware = ({ projectGuid, disabled }) => {
  const { myPermissions } = useAuth();
  const [projectHardware, setProjectHardware] = useState([]);
  const [hardware, setHardware] = useState([]);
  const [modelOptions, setModelOptions] = useState([]);
  const [firmwareOptions, setFirmwareOptions] = useState([]);
  const [colorOptions, setColorOptions] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);

  const [hardwareItem, setHardwareItem] = useState({});
  const [selectedHardwareGuid, setSelectedHardwareGuid] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [color, setColor] = useState("");
  const [firmware, setFirmware] = useState("");
  const [name, setName] = useState("");
  const [totalCount, setTotalCount] = useState("");
  const [offeringType, setOfferingType] = useState("");
  const [actionBy, setActionBy] = useState("");
  const [customFirmware, setCustomFirmware] = useState("");
  const [notes, setNotes] = useState("");
  const [execNote, setExecNote] = useState("");

  const [show, setShow] = useState(false);
  const [hideForm, setHideForm] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteBtnLoading, setDeleteBtnLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const notifySuccess = (message) => toast.success(message);
  const notifyError = (message) => toast.error(message);

  const createHardware = async (data) => {
    if (data?.value) {
      setModelNumber("");
      setColor("");
      setFirmware("");
      setSelectedHardwareGuid(data.value);
      setName({ label: data.label, value: data.value });
      const selectedHardware = hardware.find((item) => item.name === data.label);
      setModelOptions(selectedHardware.modelNumbers.map(model => ({ label: model, value: model })));
      setFirmwareOptions(selectedHardware.firmwareVersions.map(firmware => ({ label: firmware, value: firmware })));
      setColorOptions(selectedHardware.colors.map(color => ({ label: color, value: color })));
    } else {
      setName("");
      setTotalCount("");
      setOfferingType("");
      setModelNumber("");
      setColor("");
      setFirmware("");
      setSelectedHardwareGuid("");
    }
  };

  const offeringTypes = [
    {
      label: "BASE OFFERING",
      value: "BASE_OFFERING"
    },
    {
      label: "CUSTOM REQUIREMENT",
      value: "CUSTOM_REQUIREMENT"
    },
    {
      label: "ADDITIONAL OFFERING",
      value: "ADDITIONAL_OFFERING"
    },
  ];

  const actionTypes = [
    {
      label: "NA",
      value: "NA"
    },
    {
      label: "SMARTONE",
      value: "SMARTONE"
    },
    {
      label: "CLIENT",
      value: "CLIENT"
    },
    {
      label: "MANUFACTURER",
      value: "MANUFACTURER"
    }
  ];

  useEffect(() => {
    let timer;
    (async () => {
      setLoadingData(true);
      // const projectHardwareRes = await get(`/api/Project/Hardware/GetByProject/${projectGuid}`);
      // const hardwareRes = await get("/api/Hardware/GetAll");
      setProjectHardware(getProjectHardware.data);
      setHardware(getHardware.data.filter(hard => hard.isActive));
      timer = setTimeout(() => {
        setLoadingData(false);
      }, 1000);
    })();

    return () => clearTimeout(timer);
  }, [projectGuid]);

  const nameOptions = [];
  hardware.forEach(hard => {
    const obj = {};
    obj["label"] = hard.name;
    obj["value"] = hard.guid;

    nameOptions.push(obj);
  });

  const edit = (data) => {
    setHardwareItem(data);
    setShow(!show);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await post("/api/Project/Hardware/Attach",
        {
          hardwareGuid: selectedHardwareGuid,
          projectGuid,
          modelNumber: modelNumber.value,
          firmwareVersion: firmware.value,
          color: color.value,
          customFirmware: customFirmware.value,
          totalCount,
          offeringType: offeringType.value,
          actionBy: actionBy.value,
          note: notes
        });

      if (res?.success === true) {
        setLoading(false);
        setErrors({});
        setProjectHardware([res.data, ...projectHardware]);
        setSelectedHardwareGuid("");
        setName("");
        setModelNumber("");
        setFirmware("");
        setColor("");
        setModelOptions([]);
        setFirmwareOptions([]);
        setColorOptions([]);
        setCustomFirmware("");
        setOfferingType("");
        setTotalCount("");
        setActionBy("");
        setNotes("");
        notifySuccess("Added Hardware Successfully");
      }
      else {
        notifyError(res?.message);
        setLoading(false);
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: 'hardware.name',
        header: 'NAME',
        size: 100
      },
      {
        accessorKey: 'modelNumber',
        header: 'MODEL NO',
        size: 80
      },
      {
        accessorKey: 'offeringType',
        header: 'TYPE',
        size: 80,
        Cell: ({ cell }) => (cell.getValue().replaceAll('_', ' '))
      },
      {
        accessorKey: 'totalCount',
        header: 'QUANTITY',
        size: 60
      },
      {
        accessorKey: 'actionBy',
        header: 'ACTIONBY',
        size: 80,
        Cell: ({ cell, row }) => (
          <Popup
            trigger={
              <span style={{ cursor: 'pointer', pointerEvents: disabled ? "none" : null }}>
                {
                  cell.getValue() === 'SMARTONE' ?
                    <span className="text-success">{cell.getValue()}</span>
                    :
                    cell.getValue() === 'CLIENT' ?
                      <span className="text-danger">{cell.getValue()}</span>
                      :
                      cell.getValue() === 'MANUFACTURER' ?
                        <span className="text-warning">{cell.getValue()}</span>
                        :
                        cell.getValue() === 'NA' || cell.getValue() === null ? <span>{cell.getValue()}</span>
                          :
                          null
                } &nbsp;
                <i className="fas fa-chevron-right text-primary" />
              </span>
            }
            mouseEnterDelay={100}
            position="right center">
            {close => (
              <div>
                <span
                  className="dropdown-item"
                  style={{ cursor: 'pointer' }}
                  onClick={() => { execActionBy(row.original, 'SMARTONE'); close() }}
                >
                  <div className="media">
                    <div className="media-body">
                      <span className="dropdown-item-title text-success">
                        SMARTONE
                      </span>
                    </div>
                  </div>
                </span>
                <span
                  className="dropdown-item"
                  style={{ cursor: 'pointer' }}
                  onClick={() => { execActionBy(row.original, 'CLIENT'); close() }}
                >
                  <div className="media">
                    <div className="media-body">
                      <span className="dropdown-item-title text-danger">
                        CLIENT
                      </span>
                    </div>
                  </div>
                </span>
                <span
                  className="dropdown-item"
                  style={{ cursor: 'pointer' }}
                  onClick={() => { execActionBy(row.original, 'MANUFACTURER'); close() }}
                >
                  <div className="media">
                    <div className="media-body">
                      <span className="dropdown-item-title text-warning">
                        MANUFACTURER
                      </span>
                    </div>
                  </div>
                </span>
                <span
                  className="dropdown-item"
                  style={{ cursor: 'pointer' }}
                  onClick={() => { execActionBy(row.original, 'NA'); close() }}
                >
                  <div className="media">
                    <div className="media-body">
                      <span className="dropdown-item-title text-dark">
                        NA
                      </span>
                    </div>
                  </div>
                </span>
              </div>
            )}
          </Popup>
        )
      },
      {
        accessorKey: 'note',
        header: 'NOTE',
        size: 100,
        Cell: ({ cell, row }) => (
          <Popup
            trigger={
              <span
                className="text-primary"
                style={{ cursor: 'pointer', pointerEvents: disabled ? "none" : null }}
              >
                {cell.getValue() ?
                  (cell.getValue().length > 12 ?
                    cell.getValue().slice(0, 12) + ' ...'
                    : cell.getValue())
                  : ('+ ADD')}
              </span>}
            position="left center"
          >
            {close => (
              <div>
                <textarea
                  className="text-sm form-control"
                  style={{ border: 'none', outline: 'none' }}
                  rows="8"
                  defaultValue={cell.getValue()}
                  onChange={(e) => setExecNote(e.target.value)}
                />
                <button
                  className="btn btn-flat btn-primary btn-xs float-right"
                  onClick={() => { execNotes(row.original, execNote); close() }}
                >
                  SAVE
                </button>
              </div>
            )}
          </Popup >
        )
      },
      {
        accessorKey: 'guid',
        header: 'ACTION',
        size: 80,
        enableColumnActions: false,
        enableColumnFilter: false,
        enableColumnDragging: false,
        Cell: ({ row }) => (
          <Box>
            <Tooltip title="Edit" arrow>
              <IconButton
                size="small"
                color="primary"
                disabled={disabled}
                onClick={() => edit(row.original)}
              >
                <i className="fas fa-edit"></i>
              </IconButton>
            </Tooltip>
          </Box>
        )
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    ], [execNote, disabled]);

  const execNotes = async (row, note) => {
    try {
      const res = await put(`/api/Project/Hardware/${row.guid}/Update`,
        {
          modelNumber: row.modelNumber,
          firmwareVersion: row.firmwareVersion,
          color: row.color,
          customFirmware: row.customFirmware,
          totalCount: row.totalCount,
          offeringType: row.offeringType,
          actionBy: row.actionBy,
          note
        });
      if (res?.success === true) {
        const projectHardwareRes = await get(`/api/Project/Hardware/GetByProject/${projectGuid}`)
        setProjectHardware(projectHardwareRes?.data);
      }
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  const execActionBy = async (row, actionBy) => {
    try {
      const res = await put(`/api/Project/Hardware/${row.guid}/Update`,
        {
          modelNumber: row.modelNumber,
          firmwareVersion: row.firmwareVersion,
          color: row.color,
          customFirmware: row.customFirmware,
          totalCount: row.totalCount,
          offeringType: row.offeringType,
          actionBy,
          note: row.note
        });
      if (res?.success === true) {
        const projectHardwareRes = await get(`/api/Project/Hardware/GetByProject/${projectGuid}`);
        setProjectHardware(projectHardwareRes?.data);
      }
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  const handleDelete = async (table) => {
    setDeleteBtnLoading(true);
    setSelectedRows([]);
    try {
      table.getSelectedRowModel().flatRows.forEach(row => selectedRows.push(row.id));
      const res = await del("/api/Project/Hardware/Delete", [...selectedRows]);
      if (res?.success === true) {
        setDeleteBtnLoading(false);
        table.resetRowSelection();
        const filterItems = projectHardware.filter(row => !selectedRows.includes(row.guid));
        setProjectHardware(filterItems);
        notifySuccess("Deleted Hardware Successfully");
      }
    }
    catch (error) {
      setDeleteBtnLoading(false);
      notifyError(error?.response?.data?.message);
    }
  };

  const ExpandComponent = ({ data }) => (
    <pre>
      <table width="100%" style={{ textAlign: "left" }}>
        <tr>
          <td style={{ width: "20%" }}>
            <b>Firmware Version:</b>
          </td>
          <td style={{ width: "20%" }}>{data.firmwareVersion}</td>

          <td style={{ width: "15%" }}>
            <b>Custom Firmware:</b>
          </td>
          <td style={{ width: "15%" }}>{data.customFirmware ? 'Yes' : 'No'}</td>

          <td style={{ width: "15%" }}>
            <b>Color:</b>
          </td>
          <td style={{ width: "15%" }}>{data.color}</td>
        </tr>

        <tr>
          <td style={{ width: "20%" }}>
            <b>Note:</b>
          </td>
          <td colSpan={5} className="text-splitter">
            {data.note}
          </td>
        </tr>
      </table>
    </pre>
  );

  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className={`card-header ${loadingData && "d-none"}`}>
            <button
              onClick={() => setHideForm(!hideForm)}
              className="btn btn-xs btn-primary float-right"
              hidden={!myPermissions.some(i => i.name === "CreateProjectHardware")}
              disabled={disabled}
            >
              {hideForm ? (
                <i className="fas fa fa-plus"> </i>
              ) : (
                <i className="fas fa-minus"></i>
              )}{" "}
              ADD
            </button>

            <br />

            <form
              className="row"
              id="create"
              onSubmit={handleSubmit}
              hidden={hideForm}
            >

              <div className="col-md-4" style={{ zIndex: '4' }}>
                <label>Name</label><code>*</code>
                <Select
                  name="name"
                  value={name}
                  options={nameOptions}
                  onChange={(value) => createHardware(value)}
                />
                <span className='font-italic text-danger small'>{errors?.HardwareGuid}</span>
              </div>

              <div className="col-md-2" style={{ zIndex: '4' }}>
                <label>Model Number</label><code>*</code>
                <Select
                  name="model"
                  placeholder="Select"
                  value={modelNumber}
                  options={modelOptions}
                  onChange={(value) => setModelNumber(value)}
                />
                <span className='font-italic text-danger small'>{errors?.ModelNumber}</span>
              </div>

              <div className="col-md-2" style={{ zIndex: '4' }}>
                <label>Firmware Version</label><code>*</code>
                <Select
                  name="firmwareVersion"
                  placeholder="Select"
                  value={firmware}
                  options={firmwareOptions}
                  onChange={(value) => setFirmware(value)}
                />
                <span className='font-italic text-danger small'>{errors?.FirmwareVersion}</span>
              </div>

              <div className="col-md-2" style={{ zIndex: '3' }}>
                <label>Color</label><code>*</code>
                <Select
                  name="color"
                  placeholder="Select"
                  value={color}
                  options={colorOptions}
                  onChange={(value) => setColor(value)}
                />
                <span className='font-italic text-danger small'>{errors?.Color}</span>
              </div>

              <div className="col-md-2" style={{ paddingBottom: "10px" }}>
                <label>Custom Firmware</label>
                <Select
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

              <div className="col-md-3" style={{ paddingBottom: "10px", zIndex: '3' }}>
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
                />
                <span className='font-italic text-danger small'>{errors?.TotalCount}</span>
              </div>

              <div className="col-md-2" style={{ zIndex: '3' }}>
                <label>Action By</label>
                <Select
                  name="actionBy"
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
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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
          </div>

          {show &&
            <ProjectHardwareEdit
              show={show}
              setShow={setShow}
              projectGuid={projectGuid}
              setProjectHardware={setProjectHardware}
              hardwareItem={hardwareItem}
              offeringTypes={offeringTypes}
              actionTypes={actionTypes}
            />}

          <div className="card-body p-0">
            {loadingData ?
              <img
                src={loader}
                className="fp-ajux-loader"
                alt="loading"
              />
              :
              myPermissions.some(i => i.name === "ReadProjectHardware") &&
              < MaterialReactTable
                columns={columns}
                data={projectHardware}
                enableColumnFilterModes
                enableColumnOrdering
                enablePinning
                enableStickyHeader
                enableStickyFooter
                enableRowSelection={myPermissions.some(i => i.name === "DeleteProjectHardware")}
                positionToolbarAlertBanner="bottom"
                getRowId={(row) => row.guid}
                muiTablePaginationProps={{
                  rowsPerPageOptions: [10, 20, 50, 100]
                }}
                muiTableContainerProps={{ sx: { maxHeight: '650px' } }}
                initialState={{
                  density: 'compact',
                  showColumnFilters: false,
                  sorting: [{ id: 'hardware.name', desc: false }],
                  pagination: { pageSize: 10, pageIndex: 0 },
                  columnVisibility: { guid: myPermissions.some(i => i.name === "UpdateProjectHardware") }
                }}
                renderDetailPanel={({ row }) => (
                  <ExpandComponent data={row.original} />
                )}
                renderTopToolbarCustomActions={({ table }) => {
                  return (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Button
                        color="error"
                        hidden={!myPermissions.some(i => i.name === "DeleteProjectHardware")}
                        disabled={(table.getIsSomeRowsSelected() ? false : table.getIsAllPageRowsSelected() ? false : true) || deleteBtnLoading || disabled}
                        onClick={() => handleDelete(table)}
                        variant="contained"
                      >
                        Delete
                      </Button>
                    </div>
                  );
                }}
              />
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectHardware;
