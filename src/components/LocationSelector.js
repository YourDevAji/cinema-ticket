 import { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import SelectField from './SelectField';

export default function LocationSelector({ value, onChange, required = false, label = 'Location' }) {
  const { call } = useApi();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [selectedCell, setSelectedCell] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');

  useEffect(() => {
    const fetchLocations = async () => {
      setLoading(true);
      const data = await call('All locations', '/locations');
      if (data) setLocations(data);
      setLoading(false);
    };
    fetchLocations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initialize selections from value (when editing)
  useEffect(() => {
    if (value && locations.length > 0) {
      const selectedLocation = locations.find((l) => l.id === value);
      if (selectedLocation) {
        // Build path from location to root using parentId or parent.id
        const path = [];
        let current = selectedLocation;
        const visited = new Set(); // Prevent infinite loops
        
        while (current && !visited.has(current.id)) {
          visited.add(current.id);
          path.unshift(current);
          
          // Try to get parent using parentId first, then parent object
          if (current.parentId) {
            current = locations.find((l) => l.id === current.parentId);
          } else if (current.parent?.id) {
            current = locations.find((l) => l.id === current.parent.id);
          } else {
            current = null;
          }
        }
        
        // Set each level
        path.forEach((loc) => {
          if (loc.type === 'PROVINCE') setSelectedProvince(loc.id);
          if (loc.type === 'DISTRICT') setSelectedDistrict(loc.id);
          if (loc.type === 'SECTOR') setSelectedSector(loc.id);
          if (loc.type === 'CELL') setSelectedCell(loc.id);
          if (loc.type === 'VILLAGE') setSelectedVillage(loc.id);
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, locations]);

  // Get filtered options for each level
  const provinces = locations.filter((l) => l.type === 'PROVINCE');
  const districts = locations.filter(
    (l) => l.type === 'DISTRICT' && selectedProvince && (l.parentId === selectedProvince || l.parent?.id === selectedProvince)
  );
  const sectors = locations.filter(
    (l) => l.type === 'SECTOR' && selectedDistrict && (l.parentId === selectedDistrict || l.parent?.id === selectedDistrict)
  );
  const cells = locations.filter(
    (l) => l.type === 'CELL' && selectedSector && (l.parentId === selectedSector || l.parent?.id === selectedSector)
  );
  const villages = locations.filter(
    (l) => l.type === 'VILLAGE' && selectedCell && (l.parentId === selectedCell || l.parent?.id === selectedCell)
  );

  // Handle province selection
  const handleProvinceChange = (provinceId) => {
    setSelectedProvince(provinceId);
    setSelectedDistrict('');
    setSelectedSector('');
    setSelectedCell('');
    setSelectedVillage('');
    onChange(''); // Reset final selection
  };

  // Handle district selection
  const handleDistrictChange = (districtId) => {
    setSelectedDistrict(districtId);
    setSelectedSector('');
    setSelectedCell('');
    setSelectedVillage('');
    onChange(''); // Reset final selection
  };

  // Handle sector selection
  const handleSectorChange = (sectorId) => {
    setSelectedSector(sectorId);
    setSelectedCell('');
    setSelectedVillage('');
    onChange(''); // Reset final selection
  };

  // Handle cell selection
  const handleCellChange = (cellId) => {
    setSelectedCell(cellId);
    setSelectedVillage('');
    onChange(''); // Reset final selection
  };

  // Handle village selection - this is the final selection
  const handleVillageChange = (villageId) => {
    setSelectedVillage(villageId);
    onChange(villageId); // Set the final value
  };

  // Determine the final selectable location and send to parent
  useEffect(() => {
    let finalId = '';
    
    // Priority: Village > Cell > Sector > District > Province
    if (selectedCell && villages.length > 0 && selectedVillage) {
      finalId = selectedVillage;
    } else if (selectedCell && villages.length === 0) {
      finalId = selectedCell; // Use cell if no villages available
    } else if (selectedSector && cells.length === 0) {
      finalId = selectedSector; // Use sector if no cells available
    } else if (selectedDistrict && sectors.length === 0) {
      finalId = selectedDistrict; // Use district if no sectors available
    } else if (selectedProvince && districts.length === 0) {
      finalId = selectedProvince; // Use province if no districts available
    }
    
    // Only update if we have a final selection and it's different from current value
    if (finalId && finalId !== value) {
      onChange(finalId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProvince, selectedDistrict, selectedSector, selectedCell, selectedVillage, villages.length, cells.length, sectors.length, districts.length]);

  return (
    <div className="location-selector">
      {/* Province - always shown */}
      <SelectField
        label="Province"
        value={selectedProvince}
        onChange={handleProvinceChange}
        options={provinces.map((l) => ({ value: l.id, label: l.name }))}
        placeholder="Select province"
        required={required}
        loading={loading}
      />

      {/* District - shown when province is selected */}
      {selectedProvince && !loading && (
        <SelectField
          label="District"
          value={selectedDistrict}
          onChange={handleDistrictChange}
          options={districts.map((l) => ({ value: l.id, label: l.name }))}
          placeholder={districts.length === 0 ? 'No districts available' : 'Select district'}
          required={required && districts.length > 0}
          disabled={districts.length === 0}
        />
      )}

      {/* Sector - shown when district is selected */}
      {selectedDistrict && districts.length > 0 && !loading && (
        <SelectField
          label="Sector"
          value={selectedSector}
          onChange={handleSectorChange}
          options={sectors.map((l) => ({ value: l.id, label: l.name }))}
          placeholder={sectors.length === 0 ? 'No sectors available' : 'Select sector'}
          required={required && sectors.length > 0}
          disabled={sectors.length === 0}
        />
      )}

      {/* Cell - shown when sector is selected */}
      {selectedSector && sectors.length > 0 && !loading && (
        <SelectField
          label="Cell"
          value={selectedCell}
          onChange={handleCellChange}
          options={cells.map((l) => ({ value: l.id, label: l.name }))}
          placeholder={cells.length === 0 ? 'No cells available' : 'Select cell'}
          required={required && cells.length > 0}
          disabled={cells.length === 0}
        />
      )}

      {/* Village - shown when cell is selected, this is the final selection */}
      {selectedCell && cells.length > 0 && !loading && (
        <SelectField
          label="Village"
          value={selectedVillage}
          onChange={handleVillageChange}
          options={villages.map((l) => ({ value: l.id, label: l.name }))}
          placeholder={villages.length === 0 ? 'No villages available' : 'Select village'}
          required={required && villages.length > 0}
          disabled={villages.length === 0}
        />
      )}
    </div>
  );
}
