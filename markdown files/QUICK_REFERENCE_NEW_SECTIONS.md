# Quick Reference - New Resume Sections

## For Users

### How to Add an Internship
1. Scroll to "Internships" section in left panel
2. Click "Add Internship" button
3. Fill in:
   - **Company**: Name of the company
   - **Position**: Your role/title
   - **Duration**: e.g., "June 2020 - August 2021"
   - **Description**: What you did
4. Click "Add" button
5. Entry appears in resume preview instantly

### How to Add a Profile Link
1. Scroll to "Profile Links" section in left panel
2. Click "Add Profile Link" button
3. Fill in:
   - **Platform**: e.g., GitHub, LeetCode, GeeksforGeeks, HackerRank, Codewars
   - **Profile URL**: Your full profile URL (include http:// or https://)
4. Click "Add" button
5. Link appears in resume with clickable URL

### How to Delete
- Click the trash icon ❌ next to any entry to remove it

### Download Your Resume
- **PDF**: Click "Download PDF" - saves as filename_Resume.pdf
- **DOC**: Click "Download DOC" - opens as proper Word document (.docx)

---

## For Developers

### Key Code Locations

#### Frontend Components:
```
ResumeBuilder.jsx:
- Line 79-130: State initialization (resumeData with internships & profileLinks)
- Line 165-166: Form state variables
- Line 398-461: Handler functions all 4 new handlers
- Line 1100-1181: Internships form UI
- Line 1515-1580: Profile links form UI
- Line 1630-1660: Internships preview rendering
- Line 1690-1703: Profile links preview rendering

ResumeBuilder.css:
- Line 674-700: Profile links styling
```

#### Backend Processing:
```
resume_api_views.py:
- Line 349-430: download_resume_doc() function with DOCX generation
- Line 371-396: MLStripper HTML parser class
```

### Data Structure

**Internship Entry:**
```javascript
{
  id: 'timestamp-string',
  company: 'Company Name',
  position: 'Role/Position',
  duration: 'Start Year - End Year',
  description: 'What you accomplished'
}
```

**Profile Link Entry:**
```javascript
{
  id: 'timestamp-string',
  platform: 'Platform Name',
  url: 'https://...'
}
```

### Adding Another Section (if needed)

1. Add to resumeData state (line ~79)
2. Add form visibility state (line ~165)
3. Add form input state (line ~170)
4. Add handler functions (handleAdd, handleDelete)
5. Add form UI section (line ~1100)
6. Add preview rendering (line ~1620)
7. Update handleCreateNewVersion() reset
8. Add CSS styling if needed

---

## Troubleshooting

### Issue: "Failed to download DOC"
**Solution**: 
1. Check backend has `python-docx` installed: `pip install python-docx`
2. Check browser console for error details
3. Verify resume data is complete

### Issue: Profile link not clickable
**Solution**: 
1. Verify URL starts with `http://` or `https://`
2. Check browser console for errors
3. Try adding URL with protocol

### Issue: Internship not showing in preview
**Solution**:
1. Click "Add" button to confirm (not just fill form)
2. Refresh browser if needed
3. Check browser console for errors

### Issue: Downloads not working
**Solutions**:
- **PDF not working**: Check if html2pdf library loaded (browser console)
- **DOC not working**: Check backend installation of python-docx
- **Both not working**: Check browser network tab for failed requests

---

## Browser Support

✅ Chrome/EdgeChromium
✅ Firefox
✅ Safari
✅ Opera

Note: Resume download requires modern browser with blob support

---

## Dependencies Added

### Backend:
```
python-docx >= 0.8.10  # For DOCX generation
weasyprint >= 52       # For PDF fallback generation
```

Install with:
```bash
pip install python-docx weasyprint
```

---

## File Summary

| File | Changes | Purpose |
|------|---------|---------|
| ResumeBuilder.jsx | +150 lines | Added internships & profile links UI |
| ResumeBuilder.css | +30 lines | Styled profile links display |
| resume_api_views.py | ~80 lines changed | Fixed DOCX generation |
| requirements.txt | +2 lines | Added dependencies |

---

## Verification

To verify all changes are working:

1. Open React app
2. Add an internship entry
3. Add a profile link (e.g., GitHub)
4. Verify both appear in preview
5. Download PDF - should open correctly
6. Download DOC - should open in Word/compatible app
7. Verify profile link URL is clickable in preview

✅ If all above work, implementation is complete!
