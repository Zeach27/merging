import React, { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faSearch,
  faMobileAlt,
  faRefresh, faUser, faBirthdayCake, 
  faVenusMars, faIdCard, faMapMarkerAlt,
  faHeartbeat, faSyringe, faEnvelope, faPhone,
  faTimes
} from "@fortawesome/free-solid-svg-icons";

const API_URL = "http://localhost:5000/api/residents";

const getGenderColor = (gender, type = 'primary') => {
  const colors = {
    primary: {
      Male: '#3B82F6',
      Female: '#EC4899',
      Other: '#6B7280'
    },
    secondary: {
      Male: '#EFF6FF',
      Female: '#FDF2F8',
      Other: '#F3F4F6'
    },
    dark: {
      Male: '#1E40AF',
      Female: '#BE185D',
      Other: '#374151'
    },
    gradient: {
      Male: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
      Female: 'linear-gradient(135deg, #EC4899, #BE185D)',
      Other: 'linear-gradient(135deg, #6B7280, #374151)'
    },
    gradientLight: {
      Male: 'linear-gradient(to right, #EFF6FF, white)',
      Female: 'linear-gradient(to right, #FDF2F8, white)',
      Other: 'linear-gradient(to right, #F9FAFB, white)'
    },
    hoverBorder: {
      Male: '#BFDBFE',
      Female: '#FBCFE8',
      Other: '#D1D5DB'
    },
    hoverShadow: {
      Male: 'rgba(59, 130, 246, 0.15)',
      Female: 'rgba(236, 72, 153, 0.15)',
      Other: 'rgba(0,0,0,0.1)'
    },
    avatarShadow: {
      Male: 'rgba(59, 130, 246, 0.3)',
      Female: 'rgba(236, 72, 153, 0.3)',
      Other: 'rgba(0,0,0,0.2)'
    }
  };
  return colors[type][gender] || colors[type].Other;
};

export default function Residents() {
  const [residents, setResidents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedResident, setSelectedResident] = useState(null);

  useEffect(() => {
    fetchResidents();
  }, []);

  const fetchResidents = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setResidents(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const filtered = residents.filter(r => {
    const fullName = `${r.firstName || ''} ${r.lastName || ''}`.trim();
    const searchStr = (fullName + (r.username || "") + (r.idNumber || "")).toLowerCase();
    return searchStr.includes(searchTerm.toLowerCase());
  });

  const headerActions = (
    <button 
      className="button" 
      onClick={fetchResidents} 
      disabled={loading}
      style={{ 
        background: '#3B82F6', 
        color: 'white', 
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '0.625rem 1rem',
        borderRadius: '8px',
        fontWeight: 500,
        cursor: loading ? 'not-allowed' : 'pointer'
      }}
    >
      <FontAwesomeIcon icon={faRefresh} spin={loading} style={{ fontSize: '0.875rem' }} />
      <span style={{ fontSize: '0.875rem' }}>Refresh</span>
    </button>
  );

  return (
    <Layout 
      title="App Registrations" 
      subtitle="Manage registered user accounts"
      actions={headerActions}
    >
      {/* Search Bar */}
      <section style={{ marginBottom: '1.5rem' }} className="animate-fade-in">
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
            <input
              style={{ 
                width: '100%', 
                padding: '0.75rem 1rem 0.75rem 2.75rem', 
                borderRadius: '8px', 
                border: '1px solid #E5E7EB', 
                outline: 'none', 
                fontSize: '0.875rem',
                fontFamily: 'inherit',
                transition: 'border-color 0.2s'
              }}
              placeholder="Search by name, username, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={(e) => e.target.style.borderColor = '#3B82F6'}
              onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
            />
          </div>
          <div style={{ 
            fontSize: '0.8125rem', 
            color: '#6B7280', 
            fontWeight: 500,
            whiteSpace: 'nowrap',
            padding: '0.5rem 0'
          }}>
            <span style={{ color: '#3B82F6', fontWeight: 600 }}>{filtered.length}</span> {filtered.length === 1 ? 'result' : 'results'}
          </div>
        </div>
      </section>

      {/* Cards Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', 
        gap: '1rem',
        paddingBottom: '2rem'
      }} className="animate-fade-in">
        {filtered.length > 0 ? filtered.map((r) => (
          <div 
            key={r._id} 
            style={{ 
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              overflow: 'hidden',
              border: '1px solid transparent'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = getGenderColor(r.gender, 'hoverBorder');
              e.currentTarget.style.boxShadow = `0 4px 12px ${getGenderColor(r.gender, 'hoverShadow')}`;
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = 'transparent';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
            }}
            onClick={() => setSelectedResident(r)}
          >
            {/* Card Header */}
            <div style={{ 
              padding: '1.25rem',
              borderBottom: '1px solid #F3F4F6',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              background: getGenderColor(r.gender, 'gradientLight')
            }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: '12px', 
                background: getGenderColor(r.gender, 'gradient'),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {r.profileImage ? (
                  <img src={r.profileImage} alt={r.fullName} style={{ width: '100%', height: '100%', borderRadius: '12px', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: '1.125rem', fontWeight: 600, color: 'white' }}>
                    {((r.firstName || '') + ' ' + (r.lastName || '')).trim().charAt(0) || '?'}
                  </span>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#111827' }}>
                  {`${r.firstName || ''} ${r.lastName || ''}`.trim()}
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.8125rem', color: getGenderColor(r.gender, 'primary'), fontWeight: 500 }}>
                  @{r.username || 'N/A'}
                </p>
              </div>
              <button 
                style={{
                  background: getGenderColor(r.gender, 'secondary'),
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  color: getGenderColor(r.gender, 'dark'),
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedResident(r);
                }}
              >
                <FontAwesomeIcon icon={faUser} style={{ fontSize: '0.75rem' }} />
                View
              </button>
            </div>

            {/* Card Body */}
            <div style={{ padding: '1.25rem' }}>
              {/* Info Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FontAwesomeIcon icon={faIdCard} style={{ color: getGenderColor(r.gender, 'primary') }} /> ID Number
                  </div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>{r.idNumber || r._id.slice(-6).toUpperCase()}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FontAwesomeIcon icon={faBirthdayCake} style={{ color: getGenderColor(r.gender, 'primary') }} /> Age
                  </div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>{r.age || '--'} years</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FontAwesomeIcon icon={faVenusMars} style={{ color: getGenderColor(r.gender, 'primary') }} /> Gender
                  </div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>{r.gender || '-'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FontAwesomeIcon icon={faMapMarkerAlt} style={{ color: getGenderColor(r.gender, 'primary') }} /> Purok
                  </div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#374151' }}>P{r.purok || '-'}</div>
                </div>
              </div>

              {/* Health Info */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div style={{ 
                  background: '#FEF2F2', 
                  padding: '6px 10px', 
                  borderRadius: '6px',
                  fontSize: '0.75rem', 
                  fontWeight: 500, 
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: '1px solid #FEE2E2'
                }}>
                  <FontAwesomeIcon icon={faHeartbeat} style={{ color: '#DC2626' }} />
                  {r.bloodType || 'No Blood Type'}
                </div>
                <div style={{ 
                  background: '#F0FDF4', 
                  padding: '6px 10px', 
                  borderRadius: '6px',
                  fontSize: '0.75rem', 
                  fontWeight: 500, 
                  color: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: '1px solid #DCFCE7'
                }}>
                  <FontAwesomeIcon icon={faSyringe} style={{ color: '#16A34A' }} />
                  {r.vaccinationStatus || 'Not Vaccinated'}
                </div>
              </div>
            </div>
          </div>
        )) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ 
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              padding: '3rem',
              display: 'inline-block',
              border: '1px solid #E5E7EB'
            }}>
              <div style={{ color: '#D1D5DB', marginBottom: '1rem' }}>
                <FontAwesomeIcon icon={faMobileAlt} size="2x" />
              </div>
              <p style={{ fontSize: '0.9375rem', fontWeight: 500, color: '#6B7280', margin: '0 0 4px 0' }}>
                {searchTerm ? 'No matching registrations found' : 'No registrations yet'}
              </p>
              <p style={{ fontSize: '0.8125rem', color: '#9CA3AF', margin: 0 }}>
                {searchTerm ? 'Try adjusting your search terms' : 'Registered accounts will appear here'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {selectedResident && (
        <div 
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
          onClick={() => setSelectedResident(null)}
        >
          <div 
            style={{ 
              background: 'white',
              borderRadius: '16px',
              width: '100%', 
              maxWidth: '440px',
              maxHeight: '90vh',
              overflow: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ 
              padding: '1.5rem',
              borderBottom: '1px solid #E5E7EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: getGenderColor(selectedResident.gender, 'gradientLight')
            }}>
              <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, color: getGenderColor(selectedResident.gender, 'dark') }}>User Profile</h2>
              <button 
                onClick={() => setSelectedResident(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  color: '#6B7280'
                }}
              >
                <FontAwesomeIcon icon={faTimes} size="lg" />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem' }}>
              {/* Profile Section */}
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <div style={{ 
                  width: '72px', 
                  height: '72px', 
                  borderRadius: '16px', 
                  margin: '0 auto 1rem',
                  background: getGenderColor(selectedResident.gender, 'gradient'),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  boxShadow: `0 4px 12px ${getGenderColor(selectedResident.gender, 'avatarShadow')}`
                }}>
                  {selectedResident.profileImage ? (
                    <img src={selectedResident.profileImage} alt={selectedResident.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '1.75rem', fontWeight: 600, color: 'white' }}>
                      {((selectedResident.firstName || '') + ' ' + (selectedResident.lastName || '')).trim().charAt(0) || '?'}
                    </span>
                  )}
                </div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600, color: '#111827' }}>
                  {`${selectedResident.firstName || ''} ${selectedResident.lastName || ''}`.trim()}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: getGenderColor(selectedResident.gender, 'primary'), fontWeight: 500 }}>
                  @{selectedResident.username || 'N/A'}
                </p>
              </div>

              {/* Personal Information */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: getGenderColor(selectedResident.gender, 'primary'), textTransform: 'uppercase', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FontAwesomeIcon icon={faUser} /> Personal Information
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div style={{ background: '#F9FAFB', padding: '0.75rem', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.6875rem', color: '#9CA3AF', marginBottom: '2px' }}>ID Number</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>{selectedResident.idNumber || selectedResident._id.slice(-6).toUpperCase()}</div>
                  </div>
                  <div style={{ background: '#F9FAFB', padding: '0.75rem', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.6875rem', color: '#9CA3AF', marginBottom: '2px' }}>Age</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>{selectedResident.age || '--'} years</div>
                  </div>
                  <div style={{ background: '#F9FAFB', padding: '0.75rem', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.6875rem', color: '#9CA3AF', marginBottom: '2px' }}>Gender</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>{selectedResident.gender || 'Not set'}</div>
                  </div>
                  <div style={{ background: '#F9FAFB', padding: '0.75rem', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.6875rem', color: '#9CA3AF', marginBottom: '2px' }}>Birthday</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>
                      {selectedResident.birthday ? new Date(selectedResident.birthday).toLocaleDateString() : 'N/A'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: getGenderColor(selectedResident.gender, 'primary'), textTransform: 'uppercase', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FontAwesomeIcon icon={faPhone} /> Contact Information
                </div>
                <div style={{ background: '#F9FAFB', padding: '0.75rem', borderRadius: '8px' }}>
                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    {selectedResident.email && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#374151' }}>
                        <FontAwesomeIcon icon={faEnvelope} style={{ color: getGenderColor(selectedResident.gender, 'primary'), width: '16px' }} />
                        {selectedResident.email}
                      </div>
                    )}
                    {selectedResident.phoneNumber && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#374151' }}>
                        <FontAwesomeIcon icon={faPhone} style={{ color: getGenderColor(selectedResident.gender, 'primary'), width: '16px' }} />
                        {selectedResident.phoneNumber}
                      </div>
                    )}
                    {!selectedResident.email && !selectedResident.phoneNumber && (
                      <div style={{ fontSize: '0.875rem', color: '#9CA3AF' }}>No contact information</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Address */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: getGenderColor(selectedResident.gender, 'primary'), textTransform: 'uppercase', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FontAwesomeIcon icon={faMapMarkerAlt} /> Address
                </div>
                <div style={{ background: '#F9FAFB', padding: '0.75rem', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                    Purok {selectedResident.purok || '-'}
                    {selectedResident.barangay && `, ${selectedResident.barangay}`}
                  </div>
                </div>
              </div>

              {/* Health Information */}
              <div>
                <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: getGenderColor(selectedResident.gender, 'primary'), textTransform: 'uppercase', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FontAwesomeIcon icon={faHeartbeat} /> Health Information
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <div style={{ background: '#FEF2F2', padding: '0.75rem 1rem', borderRadius: '8px', flex: 1, minWidth: '120px', border: '1px solid #FEE2E2' }}>
                    <div style={{ fontSize: '0.6875rem', color: '#DC2626', fontWeight: 600, marginBottom: '2px' }}>Blood Type</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>{selectedResident.bloodType || 'Not set'}</div>
                  </div>
                  <div style={{ background: '#F0FDF4', padding: '0.75rem 1rem', borderRadius: '8px', flex: 1, minWidth: '120px', border: '1px solid #DCFCE7' }}>
                    <div style={{ fontSize: '0.6875rem', color: '#16A34A', fontWeight: 600, marginBottom: '2px' }}>Vaccination</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500, color: '#374151' }}>{selectedResident.vaccinationStatus || 'Not set'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}