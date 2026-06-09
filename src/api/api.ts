import axios from "axios";
import {ref} from "vue";



export const API_URL = import.meta.env.VITE_API_URL;

export const selectedOption = ref<string>("None");
export const selectedSpecies = ref<string>("None");
export const selectedTraits = ref<string>("None");

export const selectedSpeciesOption = ref<string>("hg38");
export const selectedForOption = ref('CRISPRko');



export const getData = async (user_id: string) => {
  const response = await axios.get(`${API_URL}/getData`, {
    params: { user_id: user_id }
  });
  return response.data;
};

export const getSeq = async (gt: string) => {
  const response = await axios.get(`${API_URL}/getSeq`, {
    params: { gen_name: gt }
  });
  return response.data;
};

export const gene_id_theo_tt = async (trait_name: string, species: string) => {
  const response = await axios.get(`${API_URL}/getGeneID`, {
    params: {
      tt: trait_name,
      species: species
    }
  });
  return response.data;
};

export const getsgRNAListFromFile = async (id: string) => {
  const response = await axios.get(`${API_URL}/api/getsgRNAListFromFile`, {
    params: { idfile: id }
  });
  return response.data;
};

export const getPrimer = async (namefilee: string, idRowe: string,
                                min_product_size: number, max_product_size: number,
                                min_primer_size: number, max_primer_size: number, optimal_primer_size: number,
                                min_tm: number, max_tm: number, optimal_tm: number
) => {
  const response = await axios.post(`${API_URL}/api/getPrimer`, {
    data: {
      namefile: namefilee,
      idRow: idRowe
    },
    primerSetting: {
      min_product_size: min_product_size,
      max_product_size: max_product_size,
      min_primer_size: min_primer_size,
      max_primer_size: max_primer_size,
      optimal_primer_size: optimal_primer_size,
      min_tm: min_tm,
      max_tm: max_tm,
      optimal_tm: optimal_tm
    }
  });
  return response.data;
};

export const getLindelPre = async (name: string, idRow: string) => {
  const response = await axios.get(`${API_URL}/api/getLindelPre`, {
    params: { idfile: name, idRow: idRow }
  });
  return response.data;
};

export const getREData = async (name: string, idRow: string) => {
  const response = await axios.get(`${API_URL}/api/getREData`, {
    params: { idfile: name, idRow: idRow }
  });
  return response.data;
};

export const getScoreDetails = async (name: string, idRow: string) => {
  const response = await axios.get(`${API_URL}/api/getScoreDetails`, {
    params: { idfile: name, idRow: idRow }
  });
  return response.data;
};

export const getMMEJDetails = async (name: string, idRow: string) => {
  const response = await axios.get(`${API_URL}/api/getMMEJDetails`, {
    params: { idfile: name, idRow: String(idRow) }
  });
  return response.data;
};


export const getSingleBowtieDetails = async (name: string, idRow: string) => {
  const response = await axios.get(`${API_URL}/api/getSingleBowtieDetails`, {
    params: { idfile: name, idRow: idRow }
  });
  return response.data;
};

export const getFastaData = async (twobitfile: string, loca: string, s1: number, s2: number) => {
  const response = await axios.get(`${API_URL}/api/getFastaData`, {
    params: {
      twobitfile: twobitfile,
      loca: loca,
      s1: s1,
      s2: s2
    }
  });
  return response.data;
};


export const checkPosition = async (task_id: string, queue_name: string) => {
  const response = await axios.get(`${API_URL}/api/checkPosition`, {
    params: { task_id: task_id, queue_name: queue_name }
  });
  return response.data;
};

export async function getSingleBowtieResult(taskId: string) {
  const res = await axios.get(`${API_URL}/api/getSingleBowtie/result/${taskId}`);
  return res.data;
}

export const indexComputing = async (idfile: string) => {
  const response = await axios.post(`${API_URL}/api/indexComputing`, {
    idfile: idfile
  });
  return response.data;
};
export async function indexComputingResult(taskId: string) {
  const res = await axios.get(`${API_URL}/api/indexComputing/result/${taskId}`);
  return res.data;
}




export const getDNAfromGeneName = async (sgRNA_len: number, name: string, spe: string,
                                         target: string, flank: boolean, iso_union: string, lpromoter: number, rpromoter:number,
                                         mingc: number, maxgc: number, scaffoldSeq: string,
                                         pam: string, requi5: string, off_target: boolean, mismatch_num: number,
                                         min_product_size: number, max_product_size: number, 
                                         min_primer_size: number , max_primer_size: number, optimal_primer_size: number, 
                                         min_tm: number, max_tm: number , optimal_tm: number
) => {
  const response = await axios.post(`${API_URL}/api/getDNAfromGeneName`, {
  request: {
    gene_name: name,
    species: spe
  },
  generalSetting: {
    sgRNA_len: sgRNA_len,
    target: target,
    flank: flank,
    iso_union: iso_union,
    lpromoter: lpromoter,
    rpromoter: rpromoter,
    min_gc: mingc,
    max_gc: maxgc,
    scaffoldSeq: scaffoldSeq
  },
  casData: {
    pam: pam,
    requi5: requi5,
    off_target: off_target,
    mismatch_num: mismatch_num
  }, 
  primerConfigData: {
    min_product_size: min_product_size,
    max_product_size: max_product_size, 
    min_primer_size: min_primer_size,
    max_primer_size: max_primer_size,
    optimal_primer_size: optimal_primer_size, 
    min_tm: min_tm,
    max_tm: max_tm, 
    optimal_tm: optimal_tm
  }
});
  return response.data;
};


export const getDNAfromCoordinate = async (coordinate: string, spe: string, sgRNA_len: number,
                                         target: string, flank: boolean, iso_union: string, lpromoter: number, rpromoter:number, mingc: number, maxgc: number,
                                          scaffoldSeq: string,
                                         pam: string, requi5: string, off_target: boolean, mismatch_num: number,
                                         min_product_size: number, max_product_size: number, 
                                         min_primer_size: number , max_primer_size: number, optimal_primer_size: number, 
                                         min_tm: number, max_tm: number , optimal_tm: number
) => {
  const response = await axios.post(`${API_URL}/api/getDNAfromCoordinate`, {
  request: {
    coordinate: coordinate,
    species: spe
  },
  generalSetting: {
    sgRNA_len: sgRNA_len,
    target: target,
    flank: flank,
    iso_union: iso_union,
    lpromoter: lpromoter,
    rpromoter: rpromoter,
    min_gc: mingc,
    max_gc: maxgc,
    scaffoldSeq: scaffoldSeq
  },
  casData: {
    pam: pam,
    requi5: requi5,
    off_target: off_target,
    mismatch_num: mismatch_num
  }, 
  primerConfigData: {
    min_product_size: min_product_size,
    max_product_size: max_product_size, 
    min_primer_size: min_primer_size,
    max_primer_size: max_primer_size,
    optimal_primer_size: optimal_primer_size, 
    min_tm: min_tm,
    max_tm: max_tm, 
    optimal_tm: optimal_tm
  }
});
  return response.data;
};


export const getDNAfromFasta = async (dna_seq: string, spe: string, sgRNA_len: number,
                                         target: string, flank: boolean, iso_union: string, lpromoter: number, rpromoter:number, mingc: number, maxgc: number,
                                         scaffoldSeq: string,
                                         pam: string, requi5: string, off_target: boolean, mismatch_num: number,
                                         min_product_size: number, max_product_size: number, 
                                         min_primer_size: number , max_primer_size: number, optimal_primer_size: number, 
                                         min_tm: number, max_tm: number , optimal_tm: number
) => {
  const response = await axios.post(`${API_URL}/api/getDNAfromFasta`, {
  request: {
    dna_seq: dna_seq,
    species: spe
  },
  generalSetting: {
    sgRNA_len: sgRNA_len,
    target: target,
    flank: flank,
    iso_union: iso_union,
    lpromoter: lpromoter,
    rpromoter: rpromoter,
    min_gc: mingc,
    max_gc: maxgc,
    scaffoldSeq: scaffoldSeq
  },
  casData: {
    pam: pam,
    requi5: requi5,
    off_target: off_target,
    mismatch_num: mismatch_num
  }, 
  primerConfigData: {
    min_product_size: min_product_size,
    max_product_size: max_product_size, 
    min_primer_size: min_primer_size,
    max_primer_size: max_primer_size,
    optimal_primer_size: optimal_primer_size, 
    min_tm: min_tm,
    max_tm: max_tm, 
    optimal_tm: optimal_tm
  }
});
  return response.data;
};



export const submitSendMail = async (name: string, maillist: string[]) => {
    await axios.post(`${API_URL}/export/submitSendMail`, {
    idfile: name,
    mail_list: maillist
  });
};


// export const createDataForNonModel = async (id: number, fasta_file: File, annotation_file: File) => {
//       const formData = new FormData();
//       formData.append("fasta_file", fasta_file);
//       formData.append("annotation_file", annotation_file);
//       formData.append("user_id", String(id));
//       try {
//        const res = await axios.post(`${API_URL}/non_model/createDataForNonModel`, formData, {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//         });
//       return res.data;
//     } catch (e: any) {
//       const message = e?.response?.data?.detail || "Lỗi không xác định";
//       throw new Error(message);
//     }
// };

export const createDataForNonModel = async (session_id: string, user_id: number, fasta_file_name: string, annotation_file_name: string, display_id: string) => {
    try {
      const res = await axios.post(`${API_URL}/non_model/createDataForNonModel`, {
      session_id: session_id,
      user_id: user_id,
      fasta_file_name: fasta_file_name,
      annotation_file_name: annotation_file_name,
      display_id: display_id
    });
      return res.data;
    } catch (e: any) {
      const message = e?.response?.data?.detail || "Lỗi không xác định";
      throw new Error(message);
    }
};






export const uploadChunk = async (SSID: string, id: number,chunk: Blob, fileId: string, filename: string, index: number,
                             total: number, fileType: "fasta" | "annotation") => {
  const form = new FormData();
  form.append("session_id", SSID);
  form.append("chunk", chunk, `${filename}.part${index}`);
  form.append("file_id", fileId);
  form.append("filename", filename);
  form.append("index", String(index));
  form.append("total", String(total));
  form.append("file_type", fileType);
  form.append("user_id", String(id));

  try {
    const res = await axios.post(`${API_URL}/non_model/upload-chunk`, form);
    return res.data;
  } catch (error: any) {
    throw error.response?.data?.detail || "up failed";
  }
};

export const mergeChunks = async (SSID: string, id: number, fileId: string, filename: string, total: number, fileType: "fasta" | "annotation") => {
  const payload = {
    session_id: SSID,
    file_id: fileId,
    filename: filename,
    total: total,
    file_type: fileType,
    user_id: id
  };
  try {
    const res = await axios.post(`${API_URL}/non_model/merge-chunks`, payload);
    return res.data;
  } catch (error: any) {
    throw error.response?.data?.detail || "Merge failed";
  }
};



export const cleanTmp = async (session_id: string, owner_id: number, file_type: string, file_name: string) => {
    const response = await axios.post(`${API_URL}/non_model/cleanTmp`, {
    session_id: session_id,
    owner_id: owner_id,
    file_type: file_type,
    file_name: file_name
  });
  return response.data;
}





export const addNewGenomeToDB = async (tabssid: string, gname: string, owner_id: number, kbstorage: number, status: string, log: string) => {
    const response = await axios.post(`${API_URL}/non_model/add_new_genome_to_db`, {
    session_id: tabssid,
    gname: gname,
    owner_id: owner_id,
    status: status,
    log: log,
    kbstorage: kbstorage,
  });
  return response.data;
}

export const getAllGenomeForUser = async (owner_id: number | string) => {
    const response = await axios.get(`${API_URL}/non_model/getAllGenomeForUser`, {
    params: { owner_id }
  });
  return response.data;
}

export const deleteTask = async (upload_id: string, task_queue_id: string, user_id: number, faname: string) => {
  console.log({
  upload_id,
  task_queue_id,
  user_id,
  faname
});

    const response = await axios.post(`${API_URL}/non_model/deleteTask`, {
    upload_id: upload_id,
    task_queue_id: task_queue_id,
    user_id: user_id,
    faname: faname
  });
  return response.data;
}
export const removeGenome = async (session_id: string, owner_id: number, gname: string) => {
    const response = await axios.post(`${API_URL}/non_model/removeGenome`, {
    session_id: session_id,
    gname: gname,
    owner_id: owner_id
  });
  return response.data;
}



export const getTaskHistory = async (displayId: string) => {
  const response = await axios.get(`${API_URL}/api/getTaskHistory/${displayId}`);
  return response.data;
};

export const checkDuplicateFiles = async (user_id: number, filename: string) => {
    const response = await axios.post(`${API_URL}/non_model/checkDuplicate`, {
    user_id: user_id,
    name: filename
  });
  return response.data.duplicate;
}

export const getGenomeStatus = async (displayId: string, ownerId: number) => {
  const response = await axios.get(`${API_URL}/non_model/genome-status/${displayId}/${ownerId}`);
  return response.data;
};

export const getGenomeMetadata = async (displayId: string) => {
  const response = await axios.get(`${API_URL}/non_model/getGenomeMetadata/${displayId}`);
  return response.data;
};

export const runFaissPipeline = async (
  display_id: string, pam_seq: string, sgRNA_length: number,
  seed_length: number, hamming_distance: number, flank_before: number, flank_after: number, maillist: string[]
) => {
    const response = await axios.post(`${API_URL}/faiss/runFaissPipeline`, {
    display_id: display_id,
    PAM: pam_seq,
    sgRNA_length: sgRNA_length,
    seed_length: seed_length,
    hamming_distance: hamming_distance,
    flank_before: flank_before,
    flank_after: flank_after,
    maillist: maillist
    });
  return response.data;
}

// --- Genome-Wide API (new) ---

export const submitGWTask = async (
  display_id: string, pam_seq: string, sgRNA_length: number,
  seed_region: number, hamming_distance: number, flank_up: number, flank_down: number, emails: string[]
) => {
  const response = await axios.post(`${API_URL}/gw/submit`, {
    display_id,
    PAM: pam_seq,
    sgRNA_length: sgRNA_length,
    seed_region,
    hamming_distance,
    flank_up,
    flank_down,
    emails,
  });
  return response.data;
}

export const getGWStatus = async (hashCode: string) => {
  const response = await axios.get(`${API_URL}/gw/status/${hashCode}`);
  return response.data;
}

export const getGWHistory = async (genomeDisplayId: string) => {
  const response = await axios.get(`${API_URL}/gw/history/${genomeDisplayId}`);
  return response.data;
}

