import {useState} from "react"
import {Container,Row,Col,Card,Form,Button,Table,Alert,Badge} from "react-bootstrap"
import {MapContainer,TileLayer,Marker,Popup} from "react-leaflet"
import L from "leaflet"
import "bootstrap/dist/css/bootstrap.min.css"
import "leaflet/dist/leaflet.css"
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png"
import markerIcon from "leaflet/dist/images/marker-icon.png"
import markerShadow from "leaflet/dist/images/marker-shadow.png"

const studentMarkerIcon = L.icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

function App() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [course, setCourse] = useState("")
  const [email, setEmail] = useState("")
  const [address, setAddress] = useState("")
  const [students, setStudents] = useState([])
  const [currentPosition, setCurrentPosition] = useState([14.5437, 120.9946])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  async function registerStudent(event) {
    event.preventDefault()

    setError("")
    setSuccess("")

    if (firstName.trim() === "" ||lastName.trim() === "" || course === "" || email.trim() === "" || address.trim() === "") {
      setError("Please complete all required fields.")
      return
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address.")
      return
    }
    setLoading(true)

    try {
      const encodedAddress = encodeURIComponent(address.trim())

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&limit=1`
      )

      const data = await response.json()

      if (data.length === 0) {
        setError("Address could not be found. Please enter a more complete address.")
        setLoading(false)
        return
      }

      const latitude = Number(data[0].lat)
      const longitude = Number(data[0].lon)

      const newStudent = {
        id: Date.now(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        course: course,
        email: email.trim(),
        address: address.trim(),
        latitude: latitude,
        longitude: longitude,
      }

      setStudents([...students, newStudent])
      setCurrentPosition([latitude, longitude])
      setSuccess("Student registered successfully.")

      setFirstName("")
      setLastName("")
      setCourse("")
      setEmail("")
      setAddress("")
    }
    catch (error) {
      setError("Unable to locate the address. Please try again.")
    }

    setLoading(false)
  }

  function deleteStudent(id) {
    const updatedStudents = students.filter(student => student.id !== id)
    setStudents(updatedStudents)
  }

  return (
    <div className="min-h-screen bg-slate-100 py-4">
      <Container fluid="xl">
        <Card className="border-0 shadow-sm mb-4">
          <Card.Body className="p-4">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="mb-1 text-3xl font-bold text-slate-800">
                  Student Location System
                </h1>
              </div>

              <Badge bg="primary" className="p-3">
                {students.length} Records
              </Badge>
            </div>
          </Card.Body>
        </Card>

        <Row className="g-4">
          <Col lg={8}>
            <Card className="h-100 border-0 shadow-sm">
              <Card.Header className="bg-white p-3">
                <h5 className="mb-0 font-bold">Student Location Map</h5>
              </Card.Header>

              <Card.Body className="p-3">
                <MapContainer
                  key={`${currentPosition[0]}-${currentPosition[1]}`}
                  center={currentPosition}
                  zoom={15}
                  className="h-96 w-full rounded-lg"
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {students.map(student => (
                    <Marker
                      key={student.id}
                      icon={studentMarkerIcon}
                      position={[student.latitude, student.longitude]}
                    >
                      <Popup>
                        <strong>
                          {student.firstName} {student.lastName}
                        </strong>
                        <br/>
                        Course: {student.course}
                        <br/>
                        Email: {student.email}
                        <br/>
                        Address: {student.address}
                        <br/>
                        Coordinates: {student.latitude.toFixed(6)}, {" "}
                        {student.longitude.toFixed(6)}
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white p-3">
                <h5 className="mb-0 font-bold">Register Student</h5>
              </Card.Header>

              <Card.Body className="p-4">
                {error && <Alert variant="danger">{error}</Alert>}
                {success && <Alert variant="success">{success}</Alert>}

                <Form onSubmit={registerStudent}>
                  <Form.Group className="mb-3">
                    <Form.Label>First Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter First Name"
                      value={firstName}
                      onChange={event => setFirstName(event.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Last Name</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter Last Name"
                      value={lastName}
                      onChange={event => setLastName(event.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Course</Form.Label>
                    <Form.Select
                      value={course}
                      onChange={event => setCourse(event.target.value)}
                    >
                      <option value="">Select Course</option>
                      <option value="BSIT">BS Information Technology</option>
                      <option value="BSCS">BS Computer Science</option>
                      <option value="BSPsyc">BS Physchology</option>
                      <option value="BST">BS Tourism</option>
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="student@email.com"
                      value={email}
                      onChange={event => setEmail(event.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      placeholder="Example: Pasay City, Philippines"
                      value={address}
                      onChange={event => setAddress(event.target.value)}
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-100 py-2"
                    disabled={loading}
                  >
                    {loading ? "Locating Address..." : "Register Student"}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Card className="mt-4 border-0 shadow-sm">
          <Card.Header className="bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="mb-1 font-bold">Student Records</h3>
              </div>

              <Badge bg="primary" className="p-2">
                {students.length} Records
              </Badge>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            <div className="overflow-x-auto">
              <Table striped hover responsive className="mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>First Name</th>
                    <th>Last Name</th>
                    <th>Course</th>
                    <th>Email</th>
                    <th>Address</th>
                    <th>Coordinates</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-5 text-center text-slate-500">
                        No students registered yet.
                      </td>
                    </tr>
                  ) : (
                    students.map((student, index) => (
                      <tr key={student.id}>
                        <td>{index + 1}</td>
                        <td>{student.firstName}</td>
                        <td>{student.lastName}</td>
                        <td>
                          <Badge bg="secondary">{student.course}</Badge>
                        </td>
                        <td>{student.email}</td>
                        <td>{student.address}</td>
                        <td>
                          {student.latitude.toFixed(4)}, {" "}
                          {student.longitude.toFixed(4)}
                        </td>
                        <td>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => deleteStudent(student.id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  )
}

export default App
