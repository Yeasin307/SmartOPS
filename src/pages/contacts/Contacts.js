import React, { useState, useEffect, useMemo } from "react";
import MaterialReactTable from 'material-react-table';
import { ListItemIcon, MenuItem, Typography, Breadcrumbs } from '@mui/material';
import { formatPhoneNumber } from 'react-phone-number-input';
import { Edit, CheckCircle } from '@mui/icons-material';
import { Button, Modal } from "react-bootstrap";
import Moment from "react-moment";
import { Link } from "react-router-dom";
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { put } from "../../utils/httpHelper";
import getContacts from "../../assets/data/contacts/contacts.json";
import ContactCreate from "./ContactCreate";
import ContactEdit from "./ContactEdit";
import useAuth from "../../hooks/useAuth";

const Contacts = () => {
  const { myPermissions, setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [contact, setContact] = useState({});
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);

  useEffect(() => {
    let timer;
    (async () => {
      document.title = "Contacts";
      showLoader();
      // const res = await get('/api/Contacts/GetAll');
      setContacts(getContacts.data);
      timer = setTimeout(() => {
        hideLoader();
      }, 1000);
    })();

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const edit = (row) => {
    setContact(row);
    setShowEdit(!showEdit);
  };

  const changeActiveStatus = (row) => {
    setContact(row);
    setConfirmationModalOpen(true);
  }

  const handleChangeActiveStatus = () => {
    put(`/api/Contacts/${contact?.guid}/UpdateStatus`, {})
      .then((res) => {
        if (res?.success === true) {
          setConfirmationModalOpen(false);
          setColor('info');
          setSeverity('success');
          setAlertMessage("Updated Status Successfully");
          setAlert(true);
          const updatedContacts = contacts.map(cont => {
            if (cont.guid === contact.guid) {
              cont.isActive = !cont.isActive;
            }
            return cont;
          });
          setContacts(updatedContacts);
        }
      })
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'NAME',
        size: 150
      },
      {
        accessorKey: 'title',
        header: 'TITLE',
        size: 150
      },
      {
        accessorKey: 'company.name',
        header: 'COMPANY',
        size: 150
      },
      {
        accessorKey: 'email',
        header: 'EMAIL',
        enableClickToCopy: true,
        size: 200
      },
      {
        accessorKey: 'phone',
        header: 'PHONE',
        enableClickToCopy: true,
        size: 200,
        Cell: ({ cell }) => (formatPhoneNumber(cell.getValue()))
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
          Contacts
        </Typography>
      </Breadcrumbs>

      {/* Main content */}
      <div className="text-right my-2">
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="btn btn-sm btn-primary"
          hidden={!myPermissions.some(i => i.name === "CreateContact")}
        >
          <i className="fas fa fa-plus"> </i> CREATE NEW
        </button>
      </div>

      {showCreate &&
        <ContactCreate
          showCreate={showCreate}
          setShowCreate={setShowCreate}
          contacts={contacts}
          setContacts={setContacts}
          setAlert={setAlert}
          setColor={setColor}
          setSeverity={setSeverity}
          setAlertMessage={setAlertMessage}
        />}

      {showEdit &&
        <ContactEdit
          showEdit={showEdit}
          setShowEdit={setShowEdit}
          contact={contact}
          contacts={contacts}
          setContacts={setContacts}
          setAlert={setAlert}
          setColor={setColor}
          setSeverity={setSeverity}
          setAlertMessage={setAlertMessage}
        />}

      <Modal
        size="sm"
        show={confirmationModalOpen}
        className="my-5 py-5"
        backdrop='static'
        style={{ zIndex: '1201' }}
      >

        <Modal.Body className="text-center">
          <Typography variant="h6">Are you sure to {contact?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
          <CheckCircle
            sx={{ color: contact?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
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

      {myPermissions.some(i => i.name === "ReadContact") &&
        <MaterialReactTable
          columns={columns}
          data={contacts}
          enableColumnFilterModes
          enableColumnOrdering
          enablePinning
          enableRowActions={myPermissions.some(i => i.name === "UpdateContact")}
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
            pagination: { pageSize: 100, pageIndex: 0 }
          }}
          renderDetailPanel={({ row }) => (
            <ExpandedComponent data={row.original} />
          )}
          renderRowActionMenuItems={({ row, closeMenu }) => [
            <MenuItem
              key={0}
              onClick={async () => {
                await closeMenu();
                edit(row.original);
              }}
              sx={{ m: 0 }}
            >
              <ListItemIcon>
                <Edit sx={{ color: 'blue' }} />
              </ListItemIcon>
              Edit Contact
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
    </div>
  );
};

export default Contacts;

const ExpandedComponent = ({ data }) => (
  <pre>
    <table className="table borderless">
      <tbody>
        <tr className="row">
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Alternate Phone</b>
          </td>
          <td className="col-3">{formatPhoneNumber(data.altPhone)}</td>
          <td className="col-3" style={{ backgroundColor: "#f2f2f2" }}>
            <b>Full Address</b>
          </td>
          <td className="col-3">{data?.address?.fullAddress}</td>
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
          <td className="col-3">{data?.createdByUser?.name}</td>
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
          <td className="col-3">{data?.updatedByUser?.name}</td>
        </tr>
      </tbody>
    </table>
  </pre>
);