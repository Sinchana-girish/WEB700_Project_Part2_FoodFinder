const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Recipe = sequelize.define(
  'Recipe',
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    cuisine: {
      type: DataTypes.STRING,
      allowNull: true
    },
    prepTimeMinutes: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    cookTimeMinutes: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    difficulty: {
      type: DataTypes.STRING,
      allowNull: true
    },
    imageUrl: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    nutrition: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {}
    },
    ingredients: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: []
    },
    instructions: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: []
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: []
    }
  },
  {
    tableName: 'recipes',
    timestamps: true
  }
);

module.exports = Recipe;