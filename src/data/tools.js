export const TOOLS = [
  {
    id: 'nmr.acquire',
    name: 'nmr.acquire',
    category: 'nmr',
    description: 'Trigger NMR acquisition run',
    schema: {
      name: 'nmr.acquire',
      description: 'Initiate a new NMR acquisition run on the specified instrument with configurable pulse sequence and acquisition parameters.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string', description: 'Target instrument identifier (e.g. "nmr-01")' },
          sample_id: { type: 'string', description: 'Sample identifier, must exist in instrument queue' },
          experiment: {
            type: 'string',
            enum: ['1H', '13C', 'COSY', 'HSQC', 'HMBC', 'NOESY', 'DEPT-135'],
            default: '1H',
            description: 'Pulse sequence / experiment type'
          },
          scans: { type: 'integer', minimum: 1, maximum: 65536, default: 16, description: 'Number of scans to accumulate' },
          sw_ppm: { type: 'number', default: 20, description: 'Spectral width in ppm' },
          relaxation_delay: { type: 'number', default: 1.0, description: 'Relaxation delay D1 in seconds' },
          priority: { type: 'string', enum: ['normal', 'high', 'urgent'], default: 'normal' }
        },
        required: ['instrument_id', 'sample_id']
      },
      returns: {
        type: 'object',
        properties: {
          run_id: { type: 'string', description: 'Unique run identifier, e.g. "run_xK9mP2n4"' },
          status: { type: 'string', enum: ['queued', 'running'] },
          estimated_duration_s: { type: 'integer' }
        }
      }
    }
  },
  {
    id: 'nmr.get_spectrum',
    name: 'nmr.get_spectrum',
    category: 'nmr',
    description: 'Retrieve processed spectrum data',
    schema: {
      name: 'nmr.get_spectrum',
      description: 'Retrieve processed NMR spectrum for a completed acquisition run.',
      inputSchema: {
        type: 'object',
        properties: {
          run_id: { type: 'string', description: 'Unique run identifier from nmr.acquire' },
          format: {
            type: 'string',
            enum: ['jcamp-dx', 'json', 'csv'],
            default: 'json',
            description: 'Output data format'
          },
          processed: {
            type: 'boolean',
            default: true,
            description: 'Return phase-corrected, baseline-corrected spectrum vs raw FID'
          },
          ppm_range: {
            type: 'array',
            items: { type: 'number' },
            minItems: 2,
            maxItems: 2,
            description: 'Optional [min_ppm, max_ppm] extraction window'
          }
        },
        required: ['run_id']
      },
      returns: {
        type: 'object',
        properties: {
          run_id: { type: 'string' },
          spectrum: { type: 'array', description: 'Array of {ppm, intensity} objects' },
          peaks: { type: 'array', description: 'Detected peaks with chemical shifts and multiplicities' },
          metadata: { type: 'object' }
        }
      }
    }
  },
  {
    id: 'nmr.get_fid',
    name: 'nmr.get_fid',
    category: 'nmr',
    description: 'Retrieve raw FID data',
    schema: {
      name: 'nmr.get_fid',
      description: 'Retrieve the raw Free Induction Decay (FID) time-domain data for post-processing.',
      inputSchema: {
        type: 'object',
        properties: {
          run_id: { type: 'string', description: 'Run identifier' },
          format: { type: 'string', enum: ['bruker', 'json', 'numpy'], default: 'json' }
        },
        required: ['run_id']
      }
    }
  },
  {
    id: 'nmr.list_samples',
    name: 'nmr.list_samples',
    category: 'nmr',
    description: 'List queued samples',
    schema: {
      name: 'nmr.list_samples',
      description: 'List all samples currently queued on the NMR instrument, with position and priority.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string', description: 'Instrument identifier' },
          status_filter: { type: 'string', enum: ['all', 'queued', 'running', 'complete'], default: 'queued' }
        },
        required: ['instrument_id']
      }
    }
  },
  {
    id: 'sem.acquire_image',
    name: 'sem.acquire_image',
    category: 'sem',
    description: 'Capture SEM image at specified params',
    schema: {
      name: 'sem.acquire_image',
      description: 'Capture a scanning electron microscope image with specified accelerating voltage, magnification, and detector configuration.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string', description: 'SEM instrument identifier' },
          sample_id: { type: 'string' },
          magnification: { type: 'number', minimum: 25, maximum: 1000000, default: 10000 },
          accel_voltage_kv: { type: 'number', minimum: 0.1, maximum: 30, default: 5.0 },
          detector: { type: 'string', enum: ['SE', 'BSE', 'STEM-BF', 'STEM-DF'], default: 'SE' },
          dwell_time_us: { type: 'number', minimum: 0.025, maximum: 100, default: 10 },
          resolution: { type: 'string', enum: ['512x512', '1024x1024', '2048x2048', '4096x4096'], default: '2048x2048' },
          working_distance_mm: { type: 'number' }
        },
        required: ['instrument_id', 'sample_id']
      }
    }
  },
  {
    id: 'sem.get_image',
    name: 'sem.get_image',
    category: 'sem',
    description: 'Retrieve acquired image + metadata',
    schema: {
      name: 'sem.get_image',
      description: 'Retrieve a previously acquired SEM image and its full instrument metadata.',
      inputSchema: {
        type: 'object',
        properties: {
          run_id: { type: 'string' },
          format: { type: 'string', enum: ['tiff', 'png', 'jpeg', 'base64'], default: 'tiff' },
          include_metadata: { type: 'boolean', default: true }
        },
        required: ['run_id']
      }
    }
  },
  {
    id: 'sem.set_magnification',
    name: 'sem.set_magnification',
    category: 'sem',
    description: 'Set instrument magnification',
    schema: {
      name: 'sem.set_magnification',
      description: 'Set the SEM magnification for the next acquisition. Must be called before sem.acquire_image if real-time control is needed.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string' },
          magnification: { type: 'number', minimum: 25, maximum: 1000000 }
        },
        required: ['instrument_id', 'magnification']
      }
    }
  },
  {
    id: 'xrd.run_scan',
    name: 'xrd.run_scan',
    category: 'xrd',
    description: 'Execute XRD scan with parameters',
    schema: {
      name: 'xrd.run_scan',
      description: 'Execute an X-ray diffraction scan with configurable 2θ range, step size, and scan speed.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string' },
          sample_id: { type: 'string' },
          two_theta_start: { type: 'number', default: 10, description: 'Start angle 2θ in degrees' },
          two_theta_end: { type: 'number', default: 90, description: 'End angle 2θ in degrees' },
          step_size_deg: { type: 'number', default: 0.01, description: 'Step size in degrees' },
          scan_speed: { type: 'string', enum: ['fast', 'standard', 'high_res'], default: 'standard' },
          radiation: { type: 'string', enum: ['Cu_Ka', 'Mo_Ka', 'Co_Ka', 'Cr_Ka'], default: 'Cu_Ka' }
        },
        required: ['instrument_id', 'sample_id']
      }
    }
  },
  {
    id: 'xrd.get_pattern',
    name: 'xrd.get_pattern',
    category: 'xrd',
    description: 'Retrieve diffraction pattern',
    schema: {
      name: 'xrd.get_pattern',
      description: 'Retrieve the processed diffraction pattern data for a completed XRD scan.',
      inputSchema: {
        type: 'object',
        properties: {
          run_id: { type: 'string' },
          format: { type: 'string', enum: ['xy', 'xye', 'json', 'cif'], default: 'json' },
          background_subtract: { type: 'boolean', default: true },
          ka2_strip: { type: 'boolean', default: false }
        },
        required: ['run_id']
      }
    }
  },
  {
    id: 'xrd.phase_identify',
    name: 'xrd.phase_identify',
    category: 'xrd',
    description: 'Run phase identification analysis',
    schema: {
      name: 'xrd.phase_identify',
      description: 'Run automated phase identification and quantification (Rietveld refinement) against the ICDD PDF-5+ database.',
      inputSchema: {
        type: 'object',
        properties: {
          run_id: { type: 'string' },
          database: { type: 'string', enum: ['ICDD-PDF5', 'COD', 'AMCSD'], default: 'ICDD-PDF5' },
          elements_hint: { type: 'array', items: { type: 'string' }, description: 'Expected elements, e.g. ["Li", "Ni", "Mn", "Co", "O"]' },
          rietveld: { type: 'boolean', default: false, description: 'Run full Rietveld refinement' }
        },
        required: ['run_id']
      }
    }
  },
  {
    id: 'ms.acquire_spectrum',
    name: 'ms.acquire_spectrum',
    category: 'ms',
    description: 'Run mass spec acquisition',
    schema: {
      name: 'ms.acquire_spectrum',
      description: 'Acquire a mass spectrum with specified ionization mode and scan parameters.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string' },
          sample_id: { type: 'string' },
          ionization: { type: 'string', enum: ['ESI+', 'ESI-', 'APCI+', 'APCI-'], default: 'ESI+' },
          mass_range: { type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 2, default: [100, 2000] },
          resolution: { type: 'number', default: 60000, description: 'Orbitrap resolution setting' },
          inject_time_ms: { type: 'number', default: 100 }
        },
        required: ['instrument_id', 'sample_id']
      }
    }
  },
  {
    id: 'ms.get_spectrum',
    name: 'ms.get_spectrum',
    category: 'ms',
    description: 'Get processed mass spectrum',
    schema: {
      name: 'ms.get_spectrum',
      description: 'Retrieve processed high-resolution mass spectrum with isotope patterns and peak assignments.',
      inputSchema: {
        type: 'object',
        properties: {
          run_id: { type: 'string' },
          format: { type: 'string', enum: ['mzml', 'json', 'csv'], default: 'json' },
          centroid: { type: 'boolean', default: true },
          min_intensity: { type: 'number', default: 1000, description: 'Minimum peak intensity threshold' }
        },
        required: ['run_id']
      }
    }
  },
  {
    id: 'hplc.run_method',
    name: 'hplc.run_method',
    category: 'hplc',
    description: 'Execute HPLC method',
    schema: {
      name: 'hplc.run_method',
      description: 'Execute a stored HPLC method or define a new gradient method on the fly.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string' },
          sample_id: { type: 'string' },
          method_name: { type: 'string', description: 'Stored method name, or omit to specify gradient inline' },
          column: { type: 'string', default: 'Agilent ZORBAX Eclipse Plus C18 (4.6×150mm, 3.5µm)' },
          flow_rate_ml_min: { type: 'number', default: 1.0 },
          injection_vol_ul: { type: 'number', default: 5.0 },
          run_time_min: { type: 'number' },
          detectors: { type: 'array', items: { type: 'string', enum: ['DAD', 'FLD', 'ELSD', 'MS'] }, default: ['DAD'] }
        },
        required: ['instrument_id', 'sample_id']
      }
    }
  },
  {
    id: 'hplc.get_chromatogram',
    name: 'hplc.get_chromatogram',
    category: 'hplc',
    description: 'Retrieve chromatogram data',
    schema: {
      name: 'hplc.get_chromatogram',
      description: 'Retrieve the chromatogram data and integrated peak table from a completed HPLC run.',
      inputSchema: {
        type: 'object',
        properties: {
          run_id: { type: 'string' },
          detector: { type: 'string', enum: ['DAD', 'FLD', 'ELSD'], default: 'DAD' },
          wavelength_nm: { type: 'number', description: 'DAD extraction wavelength in nm', default: 254 },
          format: { type: 'string', enum: ['json', 'csv', 'chemstation'], default: 'json' },
          include_peak_table: { type: 'boolean', default: true }
        },
        required: ['run_id']
      }
    }
  },
  {
    id: 'instrument.status',
    name: 'instrument.status',
    category: 'inst',
    description: 'Get instrument online/busy/error state',
    schema: {
      name: 'instrument.status',
      description: 'Get the current status, availability, and health of any Axis-connected instrument.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string', description: 'Instrument identifier, or "all" for lab-wide status' }
        },
        required: ['instrument_id']
      },
      returns: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string' },
          state: { type: 'string', enum: ['online', 'running', 'error', 'offline', 'maintenance'] },
          queue_depth: { type: 'integer' },
          current_run_id: { type: 'string' },
          uptime_h: { type: 'number' },
          last_error: { type: 'string' }
        }
      }
    }
  },
  {
    id: 'instrument.queue',
    name: 'instrument.queue',
    category: 'inst',
    description: 'Get current job queue',
    schema: {
      name: 'instrument.queue',
      description: 'Retrieve the current job queue for an instrument, with estimated wait times.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string' },
          limit: { type: 'integer', default: 20, description: 'Maximum number of queue entries to return' }
        },
        required: ['instrument_id']
      }
    }
  },
  {
    id: 'instrument.history',
    name: 'instrument.history',
    category: 'inst',
    description: 'Get run history with metadata',
    schema: {
      name: 'instrument.history',
      description: 'Retrieve the run history for an instrument, with sample IDs, durations, and outcome metadata.',
      inputSchema: {
        type: 'object',
        properties: {
          instrument_id: { type: 'string' },
          limit: { type: 'integer', default: 50 },
          since: { type: 'string', format: 'date-time', description: 'ISO 8601 cutoff timestamp' },
          status_filter: { type: 'string', enum: ['all', 'complete', 'failed', 'aborted'], default: 'all' }
        },
        required: ['instrument_id']
      }
    }
  },
]
