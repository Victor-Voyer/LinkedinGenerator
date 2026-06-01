import { DataTypes } from 'sequelize';
import { createId } from '@paralleldrive/cuid2';

export default function UserModel(sequelize) {
  return sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.STRING(25),
        primaryKey: true,
        defaultValue: () => createId(),
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      tableName: 'User',
      timestamps: true,
    }
  );
}
