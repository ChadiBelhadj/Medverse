// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

/**
 * @title MedicalRecords
 * @dev Stocke et gère les dossiers médicaux avec contrôle d'accès
 */
contract MedicalRecords {
    // Structure pour stocker les informations d'un dossier médical
    struct Record {
        string patientName;
        string diagnosis;
        string date;
        string additionalData; // Données supplémentaires en format JSON
        address doctorAddress;
        uint256 timestamp;
        bool patientConsent;
    }

    // Structure pour les médecins autorisés
    struct Doctor {
        string name;
        string specialization;
        bool isRegistered;
        uint256 registrationDate;
    }

    // Structure pour les patients
    struct Patient {
        string name;
        bool isRegistered;
        uint256 registrationDate;
        mapping(address => bool) authorizedDoctors;
    }

    // Mappings pour stocker les données
    mapping(bytes32 => Record) private records;
    mapping(address => Doctor) public doctors;
    mapping(address => mapping(bytes32 => bool)) private doctorAccess;
    mapping(address => Patient) private patients;
    
    // Stocke les identifiants des dossiers par patient
    mapping(address => bytes32[]) private patientRecords;
    
    // Propriétaire du contrat
    address public owner;
    
    // Événements
    event RecordAdded(bytes32 indexed recordId, address indexed patientAddress, address indexed doctorAddress);
    event DoctorRegistered(address indexed doctorAddress, string name);
    event PatientRegistered(address indexed patientAddress, string name);
    event ConsentUpdated(address indexed patientAddress, address indexed doctorAddress, bool hasConsent);
    event AccessGranted(address indexed doctorAddress, bytes32 indexed recordId);
    
    // Modificateurs
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }
    
    modifier onlyDoctor() {
        require(doctors[msg.sender].isRegistered, "Only registered doctors can perform this action");
        _;
    }
    
    // Constructeur
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Enregistre un nouveau médecin
     * @param _doctorAddress Adresse du médecin
     * @param _name Nom du médecin
     * @param _specialization Spécialisation du médecin
     */
    function registerDoctor(address _doctorAddress, string memory _name, string memory _specialization) public onlyOwner {
        require(!doctors[_doctorAddress].isRegistered, "Doctor already registered");
        
        doctors[_doctorAddress] = Doctor({
            name: _name,
            specialization: _specialization,
            isRegistered: true,
            registrationDate: block.timestamp
        });
        
        emit DoctorRegistered(_doctorAddress, _name);
    }
    
    /**
     * @dev Enregistre un nouveau patient
     * @param _patientAddress Adresse du patient
     * @param _name Nom du patient
     */
    function registerPatient(address _patientAddress, string memory _name) public onlyOwner {
        require(!patients[_patientAddress].isRegistered, "Patient already registered");
        
        Patient storage newPatient = patients[_patientAddress];
        newPatient.name = _name;
        newPatient.isRegistered = true;
        newPatient.registrationDate = block.timestamp;
        
        emit PatientRegistered(_patientAddress, _name);
    }
    
    /**
     * @dev Ajoute un nouveau dossier médical
     * @param _patientAddress Adresse du patient
     * @param _patientName Nom du patient
     * @param _diagnosis Diagnostic médical
     * @param _date Date de la consultation
     * @param _additionalData Données supplémentaires (format JSON)
     * @return bytes32 ID du dossier créé
     */
    function addRecord(
        address _patientAddress,
        string memory _patientName,
        string memory _diagnosis,
        string memory _date,
        string memory _additionalData
    ) 
        public 
        onlyDoctor 
        returns (bytes32) 
    {
        // Génère un ID unique pour le dossier
        bytes32 recordId = keccak256(abi.encodePacked(_patientAddress, _diagnosis, _date, block.timestamp));
        
        // Crée le dossier
        records[recordId] = Record({
            patientName: _patientName,
            diagnosis: _diagnosis,
            date: _date,
            additionalData: _additionalData,
            doctorAddress: msg.sender,
            timestamp: block.timestamp,
            patientConsent: false
        });
        
        // Ajoute l'ID du dossier à la liste des dossiers du patient
        patientRecords[_patientAddress].push(recordId);
        
        // Donne accès au médecin qui a créé le dossier
        doctorAccess[msg.sender][recordId] = true;
        
        emit RecordAdded(recordId, _patientAddress, msg.sender);
        
        return recordId;
    }
    
    /**
     * @dev Permet à un patient de donner son consentement à un médecin pour accéder à ses dossiers
     * @param _doctorAddress Adresse du médecin
     * @param _hasConsent True pour donner le consentement, false pour le retirer
     */
    function updateConsent(address _doctorAddress, bool _hasConsent) public {
        require(patients[msg.sender].isRegistered, "Patient not registered");
        require(doctors[_doctorAddress].isRegistered, "Doctor not registered");
        
        patients[msg.sender].authorizedDoctors[_doctorAddress] = _hasConsent;
        
        emit ConsentUpdated(msg.sender, _doctorAddress, _hasConsent);
    }
    
    /**
     * @dev Récupère les informations d'un dossier médical
     * @param _recordId ID du dossier à récupérer
     */
    function getRecord(bytes32 _recordId) public view returns (
        string memory patientName,
        string memory diagnosis,
        string memory date,
        string memory additionalData,
        address doctorAddress,
        uint256 timestamp,
        bool patientConsent
    ) {
        Record storage record = records[_recordId];
        
        // Vérifie que le dossier existe (date non vide comme critère simple)
        require(bytes(record.date).length > 0, "Record does not exist");
        
        // Vérifie l'accès
        require(
            msg.sender == owner ||
            doctorAccess[msg.sender][_recordId] || 
            msg.sender == record.doctorAddress,
            "Not authorized to access this record"
        );
        
        return (
            record.patientName,
            record.diagnosis,
            record.date,
            record.additionalData,
            record.doctorAddress,
            record.timestamp,
            record.patientConsent
        );
    }
    
    /**
     * @dev Récupère les IDs de tous les dossiers d'un patient
     * @param _patientAddress Adresse du patient
     */
    function getPatientRecords(address _patientAddress) public view returns (bytes32[] memory) {
        require(
            msg.sender == owner ||
            msg.sender == _patientAddress ||
            (doctors[msg.sender].isRegistered && patients[_patientAddress].authorizedDoctors[msg.sender]),
            "Not authorized to access patient records"
        );
        
        return patientRecords[_patientAddress];
    }
    
    /**
     * @dev Vérifie si un médecin est autorisé à accéder aux dossiers d'un patient
     * @param _doctorAddress Adresse du médecin
     * @param _patientAddress Adresse du patient
     */
    function checkDoctorAccess(address _doctorAddress, address _patientAddress) public view returns (bool) {
        require(patients[_patientAddress].isRegistered, "Patient not registered");
        return patients[_patientAddress].authorizedDoctors[_doctorAddress];
    }
} 