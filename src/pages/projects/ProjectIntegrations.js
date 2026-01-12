import { useState, useEffect, useMemo } from "react";
import { Box, Button, IconButton, List, ListItem, ListItemText, Tooltip, Zoom } from "@mui/material";
import { AddBox, ContentCopy, FiberManualRecord } from "@mui/icons-material";
import { toast } from "react-toastify";
import MaterialReactTable from 'material-react-table';
import Moment from "react-moment";
import Popup from 'reactjs-popup';
import 'reactjs-popup/dist/index.css';
import { get, put, del } from '../../utils/httpHelper';
import useAuth from "../../hooks/useAuth";
import loader from "../../assets/images/ajux-loader.gif";
import ProjectIntegrationCreate from "./ProjectIntegrationCreate";
import ProjectIntegrationEdit from "./ProjectIntegrationEdit";
import getIntegrations from '../../assets/data/integrations/integrations.json';
import getProjectIntegrations from '../../assets/data/project/project-integrations.json';

const ProjectIntegrations = ({ projectGuid, disabled }) => {
  const { myPermissions } = useAuth();
  const [projectIntegrations, setProjectIntegrations] = useState([]);
  const [inSuiteIntegrations, setInSuiteIntegrations] = useState([]);
  const [communityIntegrations, setCommunityIntegrations] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [filteredIntegrations, setFilteredIntegrations] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);

  const [editIntegrationItem, setEditIntegrationItem] = useState({});
  const [createIntegrationItem, setCreateIntegrationItem] = useState({});
  const [execNote, setExecNote] = useState("");

  const [loadingData, setLoadingData] = useState(false);
  const [deleteBtnLoading, setDeleteBtnLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const notifySuccess = (message) => toast.success(message);
  const notifyError = (message) => toast.error(message);

  useEffect(() => {
    let timer;
    (async () => {
      setLoadingData(true);
      // const projectIntegrationsRes = await get(`/api/Project/Integrations/GetByProject/${projectGuid}`);
      // const integrationsRes = await get("/api/IntegrationItem/GetAll");
      setProjectIntegrations(getProjectIntegrations.data);
      setIntegrations(getIntegrations.data);

      timer = setTimeout(() => {
        setLoadingData(false);
      }, 1000);
    })();

    return () => clearTimeout(timer);
  }, [projectGuid]);

  useMemo(() => {
    setInSuiteIntegrations(projectIntegrations.filter(int => int?.integrationItem?.application === "Both" || int?.integrationItem?.application === "InSuite"));
    setCommunityIntegrations(projectIntegrations.filter(int => int?.integrationItem?.application === "Both" || int?.integrationItem?.application === "Community"));
    setFilteredIntegrations(integrations.filter(int => int.isActive && !projectIntegrations.find(projectInt => projectInt.integrationItem.guid === int.guid)))
  }, [integrations, projectIntegrations]);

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

  const offeringTypes = [
    {
      label: "BASE OFFERING",
      value: "BASE_OFFERING",
    },
    {
      label: "EXTERNAL INTEGRATION",
      value: "EXTERNAL_INTEGRATION",
    },
    {
      label: "UPGRADES",
      value: "UPGRADES",
    },
    {
      label: "SOFTWARE FEATURES",
      value: "SOFTWARE_FEATURES",
    },
    {
      label: "SOFTWARE INTEGRATION",
      value: "SOFTWARE_INTEGRATION",
    }
  ];

  const statusTypes = [
    {
      label: "Not Initiated",
      value: "NotInitiated"
    },
    {
      label: "Ongoing",
      value: "Ongoing"
    },
    {
      label: "Confirmed",
      value: "Confirmed"
    },
    {
      label: "To be Confirmed",
      value: "ToBeConfirmed"
    },
    {
      label: "Not Required",
      value: "NotRequired"
    },
    {
      label: "Buyer's Upgrade",
      value: "BuyersUpgrade"
    }
  ];

  const createIntegration = (data) => {
    setCreateIntegrationItem(data);
    setShowCreateModal(!showCreateModal);
  };

  const editIntegration = (data) => {
    setEditIntegrationItem(data);
    setShowEditModal(!showEditModal);
  };

  const projectIntegrationColumns = useMemo(
    () => [
      {
        accessorKey: 'integrationItem.description',
        header: 'NAME',
        size: 150
      },
      {
        accessorKey: 'company.name',
        header: 'MANUFACTURER',
        size: 150,
        Cell: ({ cell }) => (
          <span
            className={!cell.getValue() && "text-danger"}
          >
            {cell.getValue() || 'TBD'}
          </span>
        )
      },
      {
        accessorKey: 'status',
        header: 'STATUS',
        size: 100,
        Cell: ({ cell }) => (
          <span
            className={(cell.getValue() === "Ongoing" || cell.getValue() === "ToBeConfirmed") && "text-danger"}
          >
            {statusTypes.find(status => status.value === cell.getValue())?.label}
          </span>
        )
      },
      {
        accessorKey: 'actionBy',
        header: 'ACTIONBY',
        size: 100,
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
        accessorKey: 'notes',
        header: 'NOTE',
        size: 150,
        Cell: ({ cell, row }) => (
          <Popup
            trigger={
              <span
                style={{
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  pointerEvents: disabled ? "none" : null
                }}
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
        size: 100,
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
                onClick={() => editIntegration(row.original)}
              >
                <i className="fas fa-edit" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Duplicate" arrow>
              <IconButton
                size="small"
                color="warning"
                disabled={disabled}
                onClick={() => createIntegration(row.original.integrationItem)}
              >
                <ContentCopy />
              </IconButton>
            </Tooltip>
          </Box>
        )
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    ], [execNote, disabled]);

  const integrationColumns = useMemo(
    () => [
      {
        accessorKey: 'description',
        header: 'INTEGRATION',
        size: 150
      },
      {
        accessorKey: 'integrationType',
        header: 'TYPE',
        size: 150,
        Cell: ({ cell }) => cell.getValue() || ""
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
        Cell: ({ cell }) => (cell.getValue().length < 1 ?
          <Box>{cell.getValue()?.length}</Box>
          :
          <Tooltip
            arrow
            TransitionComponent={Zoom}
            title={
              <List sx={{ paddingY: '0px', marginY: '0px' }}>
                {cell.getValue()?.map(vendor =>
                  <ListItem disablePadding sx={{ paddingY: '0px', marginY: '0px' }}>
                    <FiberManualRecord sx={{ fontSize: 10, marginRight: '4px' }} />
                    <ListItemText primary={vendor.label} sx={{ paddingY: '0px', marginY: '0px' }} />
                  </ListItem>
                )}
              </List>
            }
          >
            <Box>{cell.getValue()?.length}</Box>
          </Tooltip >
        )
      },
      {
        accessorKey: 'guid',
        header: 'ACTION',
        size: 100,
        enableColumnActions: false,
        enableColumnFilter: false,
        enableColumnDragging: false,
        Cell: ({ row }) => (
          <Box>
            <Tooltip title="Add" arrow>
              <IconButton
                size="small"
                color="success"
                disabled={disabled}
                onClick={() => createIntegration(row.original)}
              >
                <AddBox />
              </IconButton>
            </Tooltip>
          </Box>
        )
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    ], [disabled]);

  const execNotes = async (row, note) => {
    try {
      const res = await put(`/api/Project/Integrations/${row.guid}/Update`,
        {
          notes: note,
          offeringType: row.offeringType,
          companyGuid: row?.company?.guid,
          businessArrangementNotes: row.businessArrangementNotes,
          vendorVersion: row.vendorVersion,
          vendorHardware: row.vendorHardware,
          vendorDirectSupport: row.vendorDirectSupport,
          totalCount: row.totalCount,
          actionBy: row.actionBy
        });
      if (res?.success === true) {
        const projectIntegrationsRes = await get(`/api/Project/Integrations/GetByProject/${projectGuid}`);
        setProjectIntegrations(projectIntegrationsRes?.data);
      }
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  const execActionBy = async (row, actionBy) => {
    try {
      const res = await put(`/api/Project/Integrations/${row.guid}/Update`,
        {
          notes: row.notes,
          offeringType: row.offeringType,
          companyGuid: row?.company?.guid,
          businessArrangementNotes: row.businessArrangementNotes,
          vendorVersion: row.vendorVersion,
          vendorHardware: row.vendorHardware,
          vendorDirectSupport: row.vendorDirectSupport,
          totalCount: row.totalCount,
          actionBy
        });
      if (res?.success === true) {
        const projectIntegrationsRes = await get(`/api/Project/Integrations/GetByProject/${projectGuid}`);
        setProjectIntegrations(projectIntegrationsRes?.data);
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
      const res = await del("/api/Project/Integrations/Delete", [...selectedRows]);
      if (res?.success === true) {
        setDeleteBtnLoading(false);
        table.resetRowSelection();
        const filterItems = projectIntegrations.filter(row => !selectedRows.includes(row.guid));
        setProjectIntegrations(filterItems);
        notifySuccess("Deleted Integration Successfully");
      }
    }
    catch (error) {
      setDeleteBtnLoading(false);
      notifyError(error?.response?.data?.message);
    }
  };

  const ExpandProjectIntegration = ({ data }) => (
    <pre>
      <table>
        <tr>
          <td>
            <b>Type:</b>
          </td>
          <td>&nbsp;{data.type}</td>
        </tr>
        <tr>
          <td>
            <b>Business Arrangement:</b>
          </td>
          <td>&nbsp;{data.businessArrangement}</td>
        </tr>
        <tr>
          <td>
            <b>Vendor Hardware:</b>
          </td>
          <td>&nbsp;{data.vendorHardware}</td>
        </tr>
        <tr>
          <td>
            <b>Manufacturer Direct Support:</b>
          </td>
          <td>&nbsp;{data.vendorDirectSupport ? "Yes" : "No"}</td>
        </tr>
        <tr>
          <td>
            <b>Business Arrangement Notes:</b>
          </td>
          <td className="text-splitter">&nbsp;{data.businessArrangementNotes}</td>
        </tr>
      </table>
    </pre>
  );

  const ExpandIntegration = ({ data }) => (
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

  return (
    <div className="row">
      <div className="col-12">
        <div className="card">

          {showCreateModal &&
            <ProjectIntegrationCreate
              show={showCreateModal}
              setShow={setShowCreateModal}
              projectIntegrations={projectIntegrations}
              setProjectIntegrations={setProjectIntegrations}
              integrationItem={createIntegrationItem}
              vendorOptions={[
                { value: null, label: 'Select an option' },
                ...(createIntegrationItem?.vendors?.sort((a, b) => a.label > b.label ? 1 : -1) || []),
              ]}
              offeringTypes={offeringTypes}
              statusTypes={statusTypes}
              actionTypes={actionTypes}
              projectGuid={projectGuid}
            />}

          {showEditModal &&
            <ProjectIntegrationEdit
              show={showEditModal}
              setShow={setShowEditModal}
              setProjectIntegrations={setProjectIntegrations}
              integrationItem={editIntegrationItem}
              vendorOptions={[
                { value: null, label: 'TBD' },
                ...(editIntegrationItem?.integrationItem?.vendors?.sort((a, b) => a.label > b.label ? 1 : -1) || []),
              ]}
              offeringTypes={offeringTypes}
              statusTypes={statusTypes}
              actionTypes={actionTypes}
              projectGuid={projectGuid}
            />}

          <div className="card-body p-0">
            {loadingData ?
              <img
                src={loader}
                className="fp-ajux-loader"
                alt="loading"
              />
              :
              <>
                {myPermissions.some(i => i.name === "ReadProjectIntegration") &&
                  <>

                    <div className="p-2">
                      <h4>Project Integrations (In-suite Integrations)</h4>
                      <p className="font-italic text-gray">Integration items that are of type IN-SUITE</p>
                    </div>

                    < MaterialReactTable
                      columns={projectIntegrationColumns}
                      data={inSuiteIntegrations}
                      enableColumnFilterModes
                      enableColumnOrdering
                      enablePinning
                      enableStickyHeader
                      enableStickyFooter
                      enableDensityToggle={false}
                      enableFullScreenToggle={false}
                      enableRowSelection={myPermissions.some(i => i.name === "DeleteProjectIntegration")}
                      positionToolbarAlertBanner="bottom"
                      getRowId={(row) => row.guid}
                      muiTablePaginationProps={{
                        rowsPerPageOptions: [5, 10, 50, 100]
                      }}
                      muiTableContainerProps={{ sx: { maxHeight: '366px' } }}
                      muiTableBodyCellProps={() => ({
                        sx: { paddingY: '2px' }
                      })}
                      muiTableBodyRowProps={({ row }) => ({
                        hover: false,
                        sx: {
                          backgroundColor: row.original.status === "NotRequired" ? '#8080804d' : 'initial'
                        }
                      })}
                      initialState={{
                        density: 'compact',
                        showColumnFilters: false,
                        sorting: [{ id: 'integrationItem.description', desc: false }],
                        pagination: { pageSize: 5, pageIndex: 0 },
                        columnVisibility: { guid: myPermissions.some(i => i.name === "UpdateProjectIntegration") }
                      }}
                      renderDetailPanel={({ row }) => (
                        <ExpandProjectIntegration data={row.original} />
                      )}
                      renderTopToolbarCustomActions={({ table }) => {
                        return (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Button
                              color="error"
                              hidden={!myPermissions.some(i => i.name === "DeleteProjectIntegration") || (table.getIsSomeRowsSelected() ? false : table.getIsAllPageRowsSelected() ? false : true) || disabled}
                              disabled={deleteBtnLoading}
                              onClick={() => handleDelete(table)}
                              variant="contained"
                            >
                              Delete
                            </Button>
                          </div>
                        );
                      }}
                    />

                    <div className="p-2">
                      <h4>Project Integrations (Community Integrations)</h4>
                      <p className="font-italic text-gray">Integration items that are of type COMMUNITY</p>
                    </div>

                    < MaterialReactTable
                      columns={projectIntegrationColumns}
                      data={communityIntegrations}
                      enableColumnFilterModes
                      enableColumnOrdering
                      enablePinning
                      enableStickyHeader
                      enableStickyFooter
                      enableDensityToggle={false}
                      enableFullScreenToggle={false}
                      enableRowSelection={myPermissions.some(i => i.name === "DeleteProjectIntegration")}
                      positionToolbarAlertBanner="bottom"
                      getRowId={(row) => row.guid}
                      muiTablePaginationProps={{
                        rowsPerPageOptions: [5, 10, 50, 100]
                      }}
                      muiTableContainerProps={{ sx: { maxHeight: '366px' } }}
                      muiTableBodyCellProps={() => ({
                        sx: { paddingY: '2px' }
                      })}
                      muiTableBodyRowProps={({ row }) => ({
                        hover: false,
                        sx: {
                          backgroundColor: row.original.status === "NotRequired" ? '#8080804d' : 'initial'
                        }
                      })}
                      initialState={{
                        density: 'compact',
                        showColumnFilters: false,
                        sorting: [{ id: 'integrationItem.description', desc: false }],
                        pagination: { pageSize: 5, pageIndex: 0 },
                        columnVisibility: { guid: myPermissions.some(i => i.name === "UpdateProjectIntegration") }
                      }}
                      renderDetailPanel={({ row }) => (
                        <ExpandProjectIntegration data={row.original} />
                      )}
                      renderTopToolbarCustomActions={({ table }) => {
                        return (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Button
                              color="error"
                              hidden={!myPermissions.some(i => i.name === "DeleteProjectIntegration") || (table.getIsSomeRowsSelected() ? false : table.getIsAllPageRowsSelected() ? false : true) || disabled}
                              disabled={deleteBtnLoading}
                              onClick={() => handleDelete(table)}
                              variant="contained"
                            >
                              Delete
                            </Button>
                          </div>
                        );
                      }}
                    />

                  </>
                }

                <div className="p-2">
                  <h4>Available Integrations</h4>
                  <p className="font-italic text-gray">Integration items that are available to be added to this project</p>
                </div>

                {myPermissions.some(i => i.name === "CreateProjectIntegration") &&
                  < MaterialReactTable
                    columns={integrationColumns}
                    data={filteredIntegrations}
                    enableColumnFilterModes
                    enableColumnOrdering
                    enablePinning
                    enableStickyHeader
                    enableStickyFooter
                    enableDensityToggle={false}
                    enableFullScreenToggle={false}
                    getRowId={(row) => row.guid}
                    muiTablePaginationProps={{
                      rowsPerPageOptions: [5, 10, 50, 100]
                    }}
                    muiTableContainerProps={{ sx: { maxHeight: '428px' } }}
                    muiTableBodyCellProps={{
                      sx: { paddingY: '2px' }
                    }}
                    initialState={{
                      density: 'compact',
                      showColumnFilters: false,
                      sorting: [{ id: 'description', desc: false }],
                      pagination: { pageSize: 5, pageIndex: 0 }
                    }}
                    renderDetailPanel={({ row }) => (
                      <ExpandIntegration data={row.original} />
                    )}
                  />}
              </>
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectIntegrations;
