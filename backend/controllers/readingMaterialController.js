const ReadingMaterial = require('../models/ReadingMaterial');
const path = require('path');
const fs = require('fs');

// Create a new reading material (Admin access only)
exports.createReadingMaterial = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: 'File is required' });
    }
    const filePath = req.file.path;
    const newMaterial = new ReadingMaterial({ title, description, filePath });
    await newMaterial.save();
    res.status(201).json(newMaterial);
  } catch (error) {
    res.status(500).json({ message: 'Error creating reading material', error });
  }
};

// Update reading material by ID (Admin access only)
exports.updateReadingMaterial = async (req, res) => {
  try {
    const { title, description } = req.body;
    const updatedMaterial = await ReadingMaterial.findByIdAndUpdate(
      req.params.id,
      { title, description },
      { new: true }
    );
    if (!updatedMaterial) {
      return res.status(404).json({ message: 'Reading material not found' });
    }
    res.status(200).json(updatedMaterial);
  } catch (error) {
    res.status(500).json({ message: 'Error updating reading material', error });
  }
};

// Delete reading material by ID (Admin access only)
exports.deleteReadingMaterial = async (req, res) => {
  try {
      const materialId = req.params.id; // Get material ID from request params
      const material = await ReadingMaterial.findById(materialId);

      if (!material) {
          return res.status(404).json({ message: 'Reading material not found' });
      }

      const filePath = path.resolve(material.filePath);

      // Check if the file exists before attempting to delete
      if (fs.existsSync(filePath)) {
          fs.unlink(filePath, async (unlinkErr) => {
              if (unlinkErr) {
                  // Log the error, but continue to delete the record
                  console.error('Error deleting file:', unlinkErr);
                  res.status(500).json({ 
                      message: 'Reading material deleted from database, but there was an error deleting the file.',
                      error: unlinkErr.message 
                  });
              } else {
                  // File deleted successfully, now delete the document
                  try {
                      await material.deleteOne(); 
                      res.status(200).json({ message: 'Reading material deleted successfully' });
                  } catch (removeErr) {
                      console.error('Error deleting material from database:', removeErr);
                      res.status(500).json({ 
                          message: 'Error deleting material from database after file deletion.',
                          error: removeErr.message 
                      });
                  }
              }
          });
      } else {
          // File doesn't exist, but still remove the database record
          console.warn(`File not found at ${filePath}, removing database record anyway.`);
          try {
              await material.deleteOne();
              res.status(200).json({ message: 'Reading material deleted from database (file was already missing).' });
          } catch (removeErr) {
              console.error('Error deleting material from database:', removeErr);
              res.status(500).json({ 
                  message: 'Error deleting material from database, even though file was missing.',
                  error: removeErr.message 
              });
          }
      }
  } catch (error) {
      console.error('Unexpected error deleting reading material:', error);
      res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get all reading materials (Admin access only)
exports.getAllReadingMaterials = async (req, res) => {
  try {
    const materials = await ReadingMaterial.find();
    res.status(200).json(materials);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reading materials', error });
  }
};

// Get reading material by ID (Student and Viewer access)
exports.getReadingMaterialById = async (req, res) => {
  try {
    const material = await ReadingMaterial.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Reading material not found' });
    }
    res.status(200).json(material);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reading material', error });
  }
};

// Download reading material file by ID (Student and Viewer access)
exports.downloadReadingMaterialFile = async (req, res) => {
  try {
    const material = await ReadingMaterial.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Reading material not found' });
    }
    const filePath = path.resolve(material.filePath);
    res.download(filePath, (err) => {
      if (err) {
        res.status(500).json({ message: 'Error downloading file', error: err });
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error downloading file', error });
  }
};
