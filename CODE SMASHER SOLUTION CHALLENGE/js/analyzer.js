/**
 * Report Analyzer Script
 * Simulates a smart AI medical report analysis using intelligent keyword grouping.
 */

let isProcessingFile = false;

function resetAnalyzer() {
  document.getElementById('inputCard').style.display = 'block';
  document.getElementById('resultCard').style.display = 'none';
  document.getElementById('reportInput').value = '';
  document.getElementById('fileInput').value = '';
  document.querySelector('.loader-text').innerText = 'Analyzing medical terms and values...';
}

async function handleFileDrop(event) {
  const file = event.dataTransfer.files[0];
  if (file) await processFile(file);
}

async function handleFileUpload(event) {
  const file = event.target.files[0];
  if (file) await processFile(file);
}

async function processFile(file) {
  if (isProcessingFile) return;
  isProcessingFile = true;
  
  const ext = file.name.split('.').pop().toLowerCase();
  
  // UI update
  document.getElementById('inputCard').style.display = 'none';
  document.getElementById('loader').style.display = 'block';
  document.querySelector('.loader-text').innerText = 'Extracting text from ' + file.name + '... Please wait';

  try {
    let extractedText = '';
    
    if (ext === 'pdf') {
       extractedText = await extractPdfText(file);
    } else if (['jpg', 'jpeg', 'png'].includes(ext)) {
       extractedText = await extractImageText(file);
    } else {
       throw new Error('Unsupported file format. Please upload PDF, JPG, or PNG.');
    }
    
    // Set text to textarea
    document.getElementById('reportInput').value = extractedText;
    
    // Resume to standard analysis
    document.querySelector('.loader-text').innerText = 'Analyzing medical terms and values...';
    setTimeout(() => {
      processText(extractedText);
      isProcessingFile = false;
    }, 500);

  } catch (err) {
    console.error(err);
    alert(err.message || 'Failed to extract text from file.');
    resetAnalyzer();
    isProcessingFile = false;
  }
}

async function extractImageText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const worker = await Tesseract.createWorker('eng');
        const ret = await worker.recognize(reader.result);
        await worker.terminate();
        resolve(ret.data.text);
      } catch (err) {
        reject(new Error("OCR Failed: " + err.message));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

async function extractPdfText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const typedarray = new Uint8Array(reader.result);
        const pdf = await pdfjsLib.getDocument({data: typedarray}).promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map(item => item.str);
          fullText += strings.join(' ') + '\n';
        }
        resolve(fullText);
      } catch (err) {
        reject(new Error("PDF parsing failed: " + err.message));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read PDF file.'));
    reader.readAsArrayBuffer(file);
  });
}

function analyzeReport() {
  const input = document.getElementById('reportInput').value.trim();
  
  if (!input) {
    alert("Please paste your medical report text first.");
    return;
  }
  
  // Hide input, show loader
  document.getElementById('inputCard').style.display = 'none';
  document.getElementById('loader').style.display = 'block';
  
  // Simulate network/API delay for realism (1.5s)
  setTimeout(() => {
    processText(input);
  }, 1500);
}

function processText(text) {
  const lowerText = text.toLowerCase();
  
  // Rules for analysis
  let understanding = [];
  let tips = [];
  let status = 'healthy'; // healthy, attention, critical
  
  // 1. Diabetes / Blood Sugar
  if (lowerText.match(/glucose|sugar|hba1c|diabetes|insulin/)) {
    if (lowerText.match(/high|elevated|>|abnormal/)) {
      status = 'attention';
      understanding.push("The report indicates elevated blood sugar or HbA1c levels. This suggests a risk of diabetes or poor glycemic control.");
      tips.push("Reduce intake of refined sugars and simple carbohydrates.");
      tips.push("Engage in regular cardiovascular exercise like brisk walking.");
      tips.push("Consult an endocrinologist for further evaluation.");
    } else {
      understanding.push("Blood sugar/glucose levels appear to be mentioned and look normal.");
      tips.push("Maintain a balanced diet to keep sugar levels stable.");
    }
  }
  
  // 2. Lipid Profile / Cholesterol
  if (lowerText.match(/cholesterol|lipid|ldl|triglycerides|hdl/)) {
    if (lowerText.match(/high|elevated|>|abnormal/)) {
      status = 'attention';
      understanding.push("There are elevated levels in the lipid profile (e.g., high LDL or triglycerides). This can increase cardiovascular risk.");
      tips.push("Incorporate more soluble fiber in your diet (oats, beans, fruits).");
      tips.push("Reduce saturated fats and avoid trans fats.");
      tips.push("Monitor cardiovascular health and consult a physician.");
    } else {
      understanding.push("Cholesterol/Lipid profile indicators are present and seem to be in the normal range.");
      tips.push("Continue eating heart-healthy fats (like nuts and olive oil).");
    }
  }
  
  // 3. CBC / Blood Count / Infection
  if (lowerText.match(/wbc|leukocytes|infection|rbc|hemoglobin|platelets|cbc/)) {
    if (lowerText.match(/low|decreased|<|anemia/)) {
      status = 'attention';
      understanding.push("The report shows low blood counts (e.g., Hemoglobin or RBC), which could indicate anemia or weakness.");
      tips.push("Increase iron-rich foods like leafy greens, meat, and legumes.");
      tips.push("Ensure adequate Vitamin C intake to boost iron absorption.");
    } else if (lowerText.match(/high|elevated|infection/)) {
      status = 'attention';
      understanding.push("Elevated White Blood Cells (WBC) or other markers suggest a possible underlying infection or inflammation in the body.");
      tips.push("Stay properly hydrated and get plenty of rest.");
      tips.push("Consult a general physician to rule out any acute infection.");
    } else {
      understanding.push("Complete Blood Count (CBC) markers appear normal, indicating no immediate signs of infection or anemia.");
    }
  }
  
  // 4. Liver / Kidney
  if (lowerText.match(/sgot|sgpt|liver|creatinine|kidney|bun|bilirubin/)) {
    if (lowerText.match(/high|elevated|>|abnormal/)) {
      status = (status === 'healthy') ? 'attention' : 'critical';
      understanding.push("Liver or Kidney function markers (like SGPT, Creatinine) are elevated. This requires medical attention as organ function might be stressed.");
      tips.push("Avoid alcohol consumption and unnecessary over-the-counter medications.");
      tips.push("Drink plenty of water to naturally flush out toxins.");
      tips.push("Schedule a consultation with a specialist immediately.");
    } else {
      understanding.push("Liver and Kidney function enzymes/markers seem to be within normal limits.");
      tips.push("Maintain good hydration for optimal kidney health.");
    }
  }
  
  // 5. Blood Pressure / Hypertension
  if (lowerText.match(/bp|blood pressure|hypertension|systolic|diastolic/)) {
    if (lowerText.match(/high|elevated|fast|1[3-9][0-9]\//)) {
      status = 'attention';
      understanding.push("The report mentions high blood pressure (hypertension). Uncontrolled BP can put stress on your heart.");
      tips.push("Reduce sodium (salt) intake in your daily meals.");
      tips.push("Practice stress-management techniques such as meditation or yoga.");
    }
  }

  // Fallback if no specific keywords matched
  if (understanding.length === 0) {
    understanding.push("Based on the provided text, no specific critical anomalies were flagged in our standard check. The patient appears to be in relatively stable condition, or the report does not contain standard identifiable markers.");
    tips.push("Maintain a healthy and active lifestyle.");
    tips.push("Stay hydrated and ensure adequate sleep of 7-8 hours.");
    tips.push("Follow up with your healthcare provider for a comprehensive review.");
  }
  
  // Remove duplicate tips
  tips = [...new Set(tips)];

  // Render out
  renderResults(status, understanding, tips);
}

function renderResults(status, understanding, tips) {
  // Hide loader, show results
  document.getElementById('loader').style.display = 'none';
  const resultCard = document.getElementById('resultCard');
  resultCard.style.display = 'block';
  
  // Update Header based on status
  const titleEl = document.getElementById('resultTitle');
  titleEl.className = 'result-status status-' + status;
  
  if (status === 'healthy') {
    titleEl.innerHTML = '<div class="status-icon">✓</div><span>Overall Looking Good</span>';
  } else if (status === 'attention') {
    titleEl.innerHTML = '<div class="status-icon">⚠️</div><span style="color:var(--amber);">Attention Needed</span>';
  } else if (status === 'critical') {
    titleEl.innerHTML = '<div class="status-icon">🚨</div><span style="color:var(--red);">Critcal Markers Found</span>';
  }
  
  // Understanding
  const underDiv = document.getElementById('understandingOutput');
  underDiv.innerHTML = understanding.map(text => `<p>• ${text}</p>`).join('');
  
  // Tips
  const tipsDiv = document.getElementById('tipsOutput');
  // Add some aesthetic pills
  tipsDiv.innerHTML = tips.map(tip => `<div class="tip-pill">${tip}</div>`).join('');
}
