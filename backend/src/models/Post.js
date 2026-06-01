import { DataTypes } from 'sequelize';
import { createId } from '@paralleldrive/cuid2';

export default function PostModel(sequelize) {
  return sequelize.define(
    'Post',
    {
      id: {
        type: DataTypes.STRING(25),
        primaryKey: true,
        defaultValue: () => createId(),
      },
      userId: {
        type: DataTypes.STRING(25),
        allowNull: false,
      },
      niche: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      rawIdea: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
      mainPost: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      hooks: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      hashtags: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      tone: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      length: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      isFavorite: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      tableName: 'Post',
      timestamps: true,
      updatedAt: false,
    }
  );
}
